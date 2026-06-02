-- Migración: tabla de ejercicios para FitTrackPro
-- Los ejercicios pertenecen a un entrenador. Solo el trainer dueño puede crear/modificar/borrar.
-- Cualquier usuario autenticado puede leer ejercicios.

-- 1. Crear la tabla
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  trainer_id uuid not null references public.trainers(id) on delete cascade,
  name text not null,
  description text,
  muscle_group text not null,
  secondary_muscles text[] default '{}',
  equipment text,
  video_url text,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Trigger para actualizar updated_at automáticamente
create trigger handle_exercises_updated_at
  before update on public.exercises for each row
  execute function moddatetime(updated_at);

-- 3. Row Level Security
alter table public.exercises enable row level security;

-- Lectura: todos los usuarios autenticados pueden ver ejercicios
create policy "Cualquiera puede leer ejercicios"
  on public.exercises for select
  to authenticated
  using (true);

-- Insert: solo el trainer dueño del ejercicio
create policy "Trainers insertan sus ejercicios"
  on public.exercises for insert
  to authenticated
  with check (
    exists (select 1 from public.trainers where id = trainer_id and profile_id = auth.uid())
  );

-- Update: solo el trainer dueño del ejercicio
create policy "Trainers actualizan sus ejercicios"
  on public.exercises for update
  to authenticated
  using (
    exists (select 1 from public.trainers where id = trainer_id and profile_id = auth.uid())
  )
  with check (
    exists (select 1 from public.trainers where id = trainer_id and profile_id = auth.uid())
  );

-- Delete: solo el trainer dueño del ejercicio
create policy "Trainers eliminan sus ejercicios"
  on public.exercises for delete
  to authenticated
  using (
    exists (select 1 from public.trainers where id = trainer_id and profile_id = auth.uid())
  );

-- Nota: admins solo tienen acceso de lectura (cubierto por la policy "Cualquiera puede leer ejercicios").
-- No se agrega policy específica para admin porque no deben crear/modificar/borrar ejercicios.
