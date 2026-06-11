-- Migración: tabla de clientes para FitTrackPro
-- Cada cliente pertenece a un entrenador y se vincula a un auth.user

-- 1. Crear la tabla
create table public.clients (
  id            uuid primary key default gen_random_uuid(),
  profile_id    uuid not null unique references public.profiles(id) on delete cascade,
  trainer_id    uuid not null references public.trainers(id) on delete cascade,
  is_active     boolean not null default true,
  goal          text,
  fitness_level text,
  weight        numeric,
  height        numeric,
  birth_date    date,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 2. Trigger para actualizar updated_at automáticamente
create trigger handle_clients_updated_at
  before update on public.clients for each row
  execute function moddatetime(updated_at);

-- 3. Trigger para sincronizar current_clients_count del entrenador
create function public.sync_trainer_client_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if TG_OP = 'INSERT' then
    update public.trainers set current_clients_count = current_clients_count + 1 where id = NEW.trainer_id;
  elsif TG_OP = 'DELETE' then
    update public.trainers set current_clients_count = current_clients_count - 1 where id = OLD.trainer_id;
  end if;
  return null;
end;
$$;

create trigger trg_sync_trainer_client_count
  after insert or delete on public.clients
  for each row execute function public.sync_trainer_client_count();

-- 4. Row Level Security
alter table public.clients enable row level security;

-- Trainers CRUD total sobre sus propios clientes
create policy "Trainers gestionan sus clientes"
  on public.clients for all
  to authenticated
  using (trainer_id in (select id from public.trainers where profile_id = auth.uid()))
  with check (trainer_id in (select id from public.trainers where profile_id = auth.uid()));

-- Clientes pueden leer su propio registro
create policy "Clients leen su registro"
  on public.clients for select
  to authenticated
  using (user_id = auth.uid());

-- Admins gestionan todos los clientes
create policy "Admins gestionan todos los clientes"
  on public.clients for all
  to authenticated
  using (public.get_user_role() = 'admin')
  with check (public.get_user_role() = 'admin');
