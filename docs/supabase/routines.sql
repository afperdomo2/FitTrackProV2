-- ============================================================
-- Sistema de rutinas — FitTrackPro
-- ============================================================
--
-- DISEÑO GENERAL
-- ──────────────
-- Los entrenadores pueden:
--   a) Crear plantillas reutilizables (is_template = true) y asignarlas
--      a múltiples clientes de una sola vez.
--   b) Crear rutinas directas (is_template = false) para un cliente
--      específico, sin necesidad de guardarla como plantilla.
--
-- SNAPSHOT AL ASIGNAR
-- ───────────────────
-- Al asignar una plantilla a un cliente, el sistema crea una COPIA completa
-- (routine + routine_days + routine_day_exercises) con is_template = false.
-- Los cambios posteriores a la plantilla NO afectan asignaciones existentes;
-- solo las nuevas asignaciones toman los cambios.
-- La columna source_template_id registra de qué plantilla vino la copia.
--
-- DÍAS DE LA SEMANA
-- ─────────────────
-- week_days es un array de integers ISO 8601: 1=Lunes … 7=Domingo.
-- Ej: [1, 4] = Lunes y Jueves | [2, 5] = Martes y Viernes | [3] = Miércoles.
-- Un cliente ve su workout del día filtrando por el weekday de hoy.
--
-- REPETICIONES
-- ────────────
-- reps_min y reps_max son ambos nullable.
--   • null/null = "al fallo" o sin especificar
--   • 10/10     = exactamente 10 repeticiones
--   • 8/12      = rango de 8 a 12 repeticiones
--
-- PESO
-- ────
-- weight es siempre nullable. Muchas veces el entrenador no conoce
-- el peso inicial del cliente. Se actualiza después de la primera sesión.
--
-- LOGGING (workout_log_exercises)
-- ────────────────────────────────
-- exercise_id está denormalizado en workout_log_exercises para permitir
-- queries rápidas de historial:
--   "¿cuánto levantó este cliente la última vez que hizo este ejercicio?"
-- Sin esta columna habría que hacer JOIN a routine_day_exercises para
-- obtener el exercise_id. Con ella basta un WHERE directo.
--
-- REGLAS DE NEGOCIO (enforced en aplicación, no en DB)
-- ─────────────────────────────────────────────────────
-- • Un cliente solo puede tener UNA asignación activa (is_active = true) a la vez.
-- • Al asignar una nueva rutina, la anterior se desactiva (is_active = false).
-- • client_routine_assignments.routine_id siempre apunta a una COPIA,
--   nunca a la plantilla original (is_template = false).
--
-- Sin triggers ni RLS por el momento.
-- ============================================================

-- 1. routines
-- ─────────────────────────────────────────────────────────────
-- Almacena tanto plantillas reutilizables como rutinas de cliente.
-- is_template = true  → plantilla; aparece en la biblioteca del entrenador.
-- is_template = false → copia asignada a un cliente específico.
create table public.routines (
  id                 uuid        primary key default gen_random_uuid(),
  trainer_id         uuid        not null references public.trainers(id)  on delete cascade,
  name               text        not null,
  description        text,
  is_template        boolean     not null default false,
  -- Si es una copia, referencia a la plantilla de origen (para trazabilidad).
  -- SET NULL si la plantilla original se elimina.
  source_template_id uuid        references public.routines(id)           on delete set null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- 2. routine_days
-- ─────────────────────────────────────────────────────────────
-- Días nombrados dentro de una rutina. Ej: "Pierna", "Pecho y Hombros", "Cardio".
-- day_order: orden de visualización dentro de la rutina (no tiene relación con
--            el día de la semana — eso lo define week_days).
-- week_days: qué días de la semana aplica este bloque de entrenamiento.
create table public.routine_days (
  id         uuid        primary key default gen_random_uuid(),
  routine_id uuid        not null references public.routines(id)     on delete cascade,
  name       text        not null,
  day_order  integer     not null,
  week_days  integer[]   not null default '{}',
  notes      text,
  created_at timestamptz not null default now()
);

-- 3. routine_day_exercises
-- ─────────────────────────────────────────────────────────────
-- Ejercicios prescritos por día. Define sets, reps y peso planificado.
-- ON DELETE RESTRICT en exercise_id: un ejercicio no puede eliminarse
-- mientras esté referenciado en alguna rutina.
create table public.routine_day_exercises (
  id             uuid    primary key default gen_random_uuid(),
  routine_day_id uuid    not null references public.routine_days(id) on delete cascade,
  exercise_id    uuid    not null references public.exercises(id)    on delete restrict,
  exercise_order integer not null,
  sets           integer not null check (sets > 0),
  reps_min       integer,         -- null = sin especificar / "al fallo"
  reps_max       integer,         -- null = sin especificar / "al fallo"
  weight         numeric,         -- en kg; null = sin peso asignado aún
  rest_seconds   integer,
  notes          text
);

-- 4. client_routine_assignments
-- ─────────────────────────────────────────────────────────────
-- Asigna una rutina (siempre una copia, nunca la plantilla original)
-- a un cliente por un rango de fechas.
-- end_date null  = vigencia indefinida (se cierra manualmente con is_active = false).
-- is_active false = historial; no se borra para conservar el registro.
create table public.client_routine_assignments (
  id            uuid        primary key default gen_random_uuid(),
  client_id     uuid        not null references public.clients(id)   on delete cascade,
  -- Siempre apunta a is_template=false (la copia, no la plantilla).
  routine_id    uuid        not null references public.routines(id)  on delete cascade,
  start_date    date        not null,
  end_date      date,
  is_active     boolean     not null default true,
  trainer_notes text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 5. workout_logs
-- ─────────────────────────────────────────────────────────────
-- Una sesión de entrenamiento del cliente (un día de rutina completado).
-- completed_at null = sesión en progreso.
create table public.workout_logs (
  id             uuid        primary key default gen_random_uuid(),
  client_id      uuid        not null references public.clients(id)                      on delete cascade,
  assignment_id  uuid        not null references public.client_routine_assignments(id)   on delete cascade,
  routine_day_id uuid        not null references public.routine_days(id)                 on delete restrict,
  date           date        not null,
  started_at     timestamptz,
  completed_at   timestamptz,      -- null = sesión en progreso
  general_notes  text,
  created_at     timestamptz not null default now()
);

-- 6. workout_log_exercises
-- ─────────────────────────────────────────────────────────────
-- Registro por ejercicio dentro de una sesión (nivel de detalle = por ejercicio).
-- routine_day_exercise_id: referencia al ejercicio planificado.
--   Permite comparar "lo planeado" vs "lo ejecutado".
-- exercise_id (denormalizado): permite queries de historial sin joins adicionales.
--   Ej: SELECT * FROM workout_log_exercises
--         JOIN workout_logs USING (workout_log_id)
--        WHERE workout_logs.client_id = $1
--          AND workout_log_exercises.exercise_id = $2
--        ORDER BY workout_logs.date DESC LIMIT 1;
create table public.workout_log_exercises (
  id                      uuid    primary key default gen_random_uuid(),
  workout_log_id          uuid    not null references public.workout_logs(id)            on delete cascade,
  routine_day_exercise_id uuid    not null references public.routine_day_exercises(id)   on delete restrict,
  exercise_id             uuid    not null references public.exercises(id)               on delete restrict,
  sets_completed          integer,
  reps_completed          integer,
  weight_used             numeric,
  notes                   text
);
