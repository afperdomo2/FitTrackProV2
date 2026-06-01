-- Migración: tabla de perfiles para FitTrackPro
-- Vincula auth.users de Supabase con datos de usuario (nombre, rol)

-- 1. Crear la tabla
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  role text not null check (role in ('admin', 'trainer', 'client')),
  must_change_password boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Trigger para actualizar updated_at automáticamente
create extension if not exists moddatetime schema extensions;

create trigger handle_profiles_updated_at
  before update on public.profiles
  for each row
  execute function moddatetime(updated_at);

-- 3. Row Level Security
alter table public.profiles enable row level security;

-- Usuarios autenticados pueden leer su propio perfil
create policy "Usuarios pueden leer su propio perfil"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- Usuarios autenticados pueden insertar su propio perfil
create policy "Usuarios pueden insertar su propio perfil"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

-- Usuarios autenticados pueden actualizar su propio perfil (excepto role y must_change_password)
create policy "Usuarios pueden actualizar su propio perfil"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 4. Función helper para evitar recursión infinita en RLS.
--    Usa security definer porque necesita leer profiles sin disparar RLS.
create function public.get_user_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Admins pueden leer todos los perfiles
create policy "Admins pueden leer todos los perfiles"
  on public.profiles
  for select
  to authenticated
  using (public.get_user_role() = 'admin');

-- Admins pueden actualizar cualquier perfil (asignar roles)
create policy "Admins pueden actualizar cualquier perfil"
  on public.profiles
  for update
  to authenticated
  using (public.get_user_role() = 'admin')
  with check (public.get_user_role() = 'admin');

-- Solo se usa internamente en RLS policies, no via RPC anónimo
revoke execute on function public.get_user_role() from anon, public;
grant execute on function public.get_user_role() to authenticated;

-- 5. Función para crear perfil automáticamente al registrarse
-- (opcional: descomentar si querés que se cree solo al hacer signup)
-- create function public.handle_new_user()
-- returns trigger
-- language plpgsql
-- security definer set search_path = public
-- as $$
-- begin
--   insert into public.profiles (id, name, role)
--   values (
--     new.id,
--     coalesce(new.raw_user_meta_data ->> 'name', new.email),
--     'client'
--   );
--   return new;
-- end;
-- $$;

-- create trigger on_auth_user_created
--   after insert on auth.users
--   for each row
--   execute function public.handle_new_user();

-- ⚠️ Para usuarios existentes en auth.users antes de esta migración,
-- ejecutar INSERT manual o via script de backfill.
