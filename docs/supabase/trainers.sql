-- Migración: tabla de entrenadores para FitTrackPro
-- Vincula profiles con datos específicos de trainer

-- 1. Crear la tabla
create table public.trainers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  is_active boolean not null default true,
  speciality text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Trigger para actualizar updated_at automáticamente
create trigger handle_trainers_updated_at
  before update on public.trainers for each row
  execute function moddatetime(updated_at);

-- 3. Row Level Security
alter table public.trainers enable row level security;

-- Admins CRUD total sobre trainers
create policy "Admins gestionan trainers"
  on public.trainers for all
  to authenticated
  using (public.get_user_role() = 'admin')
  with check (public.get_user_role() = 'admin');

-- Trainers pueden leer su propio registro
create policy "Trainers leen su registro"
  on public.trainers for select
  to authenticated
  using (profile_id = auth.uid());

-- 4. Función para crear trainer via Edge Function (se ejecuta con service_role)
