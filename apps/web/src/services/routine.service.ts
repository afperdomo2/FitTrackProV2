import type {
  RoutineRow,
  RoutineInsert,
  RoutineUpdate,
  RoutineDayRow,
  RoutineDayInsert,
  RoutineDayUpdate,
  RoutineDayExerciseRow,
  RoutineDayExerciseInsert,
  RoutineDayExerciseUpdate,
  ClientRoutineAssignmentRow,
  PaginatedData,
} from '@fittrackpro/shared';
import type { RoutineWithDays } from '@fittrackpro/shared';
import { supabase } from '@/lib/supabase/client';

// ── Selects ───────────────────────────────────────────────────────────────────

const ROUTINE_WITH_DAYS_SELECT = `
  *,
  routine_days (
    *,
    routine_day_exercises (
      *,
      exercises ( id, name, muscle_group )
    )
  )
` as const;

// ── Helper: get current trainer id ────────────────────────────────────────────

async function getCurrentTrainerId(): Promise<string> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw new Error('No autenticado');

  const { data: trainer, error: trainerError } = await supabase
    .from('trainers')
    .select('id')
    .eq('profile_id', userData.user.id)
    .single();

  if (trainerError || !trainer) throw new Error('No tienes un perfil de entrenador');
  return trainer.id;
}

// ── Routines ──────────────────────────────────────────────────────────────────

export interface RoutineListParams {
  page: number;
  perPage: number;
  search?: string;
}

export async function fetchRoutines(params: RoutineListParams): Promise<PaginatedData<RoutineRow>> {
  const { page, perPage, search } = params;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const trainerId = await getCurrentTrainerId();

  let query = supabase
    .from('routines')
    .select('*', { count: 'exact' })
    .eq('trainer_id', trainerId)
    .eq('is_template', true)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (search) {
    query = query.ilike('name', `%${search}%`);
  }

  const { data, count, error } = await query;
  if (error) throw error;

  return {
    data: (data ?? []) as RoutineRow[],
    meta: {
      page,
      per_page: perPage,
      total: count ?? 0,
      total_pages: Math.ceil((count ?? 0) / perPage),
    },
  };
}

export async function fetchRoutine(id: string): Promise<RoutineWithDays> {
  const { data, error } = await supabase
    .from('routines')
    .select(ROUTINE_WITH_DAYS_SELECT)
    .eq('id', id)
    .single();

  if (error) throw error;

  const sorted = {
    ...data,
    routine_days: [...(data.routine_days ?? [])].sort((a, b) => a.day_order - b.day_order),
  };

  return sorted as unknown as RoutineWithDays;
}

export async function createRoutine(payload: {
  name: string;
  description?: string | null;
}): Promise<RoutineRow> {
  const trainerId = await getCurrentTrainerId();

  const insert: RoutineInsert = {
    trainer_id: trainerId,
    name: payload.name,
    description: payload.description ?? null,
    is_template: true,
  };

  const { data, error } = await supabase.from('routines').insert(insert).select('*').single();
  if (error) throw error;
  return data as unknown as RoutineRow;
}

export async function updateRoutine(
  id: string,
  payload: { name?: string; description?: string | null },
): Promise<RoutineRow> {
  const update: RoutineUpdate = {};
  if (payload.name !== undefined) update.name = payload.name;
  update.description = payload.description ?? null;

  const { data, error } = await supabase
    .from('routines')
    .update(update)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return data as unknown as RoutineRow;
}

export async function deleteRoutine(id: string): Promise<void> {
  const { error } = await supabase.from('routines').delete().eq('id', id);
  if (error) throw error;
}

// ── Routine Days ──────────────────────────────────────────────────────────────

export async function createRoutineDay(payload: {
  routine_id: string;
  name: string;
  day_order: number;
  week_days: number[];
  notes?: string | null;
}): Promise<RoutineDayRow> {
  const insert: RoutineDayInsert = {
    routine_id: payload.routine_id,
    name: payload.name,
    day_order: payload.day_order,
    week_days: payload.week_days,
    notes: payload.notes ?? null,
  };

  const { data, error } = await supabase.from('routine_days').insert(insert).select('*').single();

  if (error) throw error;
  return data as unknown as RoutineDayRow;
}

export async function updateRoutineDay(
  id: string,
  payload: { name?: string; day_order?: number; week_days?: number[]; notes?: string | null },
): Promise<RoutineDayRow> {
  const update: RoutineDayUpdate = {};
  if (payload.name !== undefined) update.name = payload.name;
  if (payload.day_order !== undefined) update.day_order = payload.day_order;
  if (payload.week_days !== undefined) update.week_days = payload.week_days;
  update.notes = payload.notes ?? null;

  const { data, error } = await supabase
    .from('routine_days')
    .update(update)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return data as unknown as RoutineDayRow;
}

export async function deleteRoutineDay(id: string): Promise<void> {
  const { error } = await supabase.from('routine_days').delete().eq('id', id);
  if (error) throw error;
}

// ── Routine Day Exercises ─────────────────────────────────────────────────────

export async function createRoutineDayExercise(payload: {
  routine_day_id: string;
  exercise_id: string;
  exercise_order: number;
  sets: number;
  reps_min?: number | null;
  reps_max?: number | null;
  weight?: number | null;
  rest_seconds?: number | null;
  notes?: string | null;
}): Promise<RoutineDayExerciseRow> {
  const insert: RoutineDayExerciseInsert = {
    routine_day_id: payload.routine_day_id,
    exercise_id: payload.exercise_id,
    exercise_order: payload.exercise_order,
    sets: payload.sets,
    reps_min: payload.reps_min ?? null,
    reps_max: payload.reps_max ?? null,
    weight: payload.weight ?? null,
    rest_seconds: payload.rest_seconds ?? null,
    notes: payload.notes ?? null,
  };

  const { data, error } = await supabase
    .from('routine_day_exercises')
    .insert(insert)
    .select('*')
    .single();

  if (error) throw error;
  return data as unknown as RoutineDayExerciseRow;
}

export async function updateRoutineDayExercise(
  id: string,
  payload: {
    sets?: number;
    reps_min?: number | null;
    reps_max?: number | null;
    weight?: number | null;
    rest_seconds?: number | null;
    notes?: string | null;
    exercise_order?: number;
  },
): Promise<RoutineDayExerciseRow> {
  const update: RoutineDayExerciseUpdate = {};
  if (payload.sets !== undefined) update.sets = payload.sets;
  if (payload.exercise_order !== undefined) update.exercise_order = payload.exercise_order;
  update.reps_min = payload.reps_min ?? null;
  update.reps_max = payload.reps_max ?? null;
  update.weight = payload.weight ?? null;
  update.rest_seconds = payload.rest_seconds ?? null;
  update.notes = payload.notes ?? null;

  const { data, error } = await supabase
    .from('routine_day_exercises')
    .update(update)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return data as unknown as RoutineDayExerciseRow;
}

export async function deleteRoutineDayExercise(id: string): Promise<void> {
  const { error } = await supabase.from('routine_day_exercises').delete().eq('id', id);
  if (error) throw error;
}

// ── Client Assignments ────────────────────────────────────────────────────────

export async function assignRoutineToClient(
  clientId: string,
  templateRoutineId: string,
): Promise<ClientRoutineAssignmentRow> {
  const trainerId = await getCurrentTrainerId();

  // 1. Finalize any currently active assignment for this client
  await supabase
    .from('client_routine_assignments')
    .update({ is_active: false, end_date: new Date().toISOString().split('T')[0] })
    .eq('client_id', clientId)
    .eq('is_active', true);

  // 2. Fetch the template with all days and exercises
  const { data: template, error: fetchError } = await supabase
    .from('routines')
    .select(
      `*,
      routine_days (
        *,
        routine_day_exercises ( * )
      )
    `,
    )
    .eq('id', templateRoutineId)
    .single();

  if (fetchError || !template) throw new Error('Plantilla no encontrada');

  // 3. Create a copy of the routine (snapshot)
  const { data: copiedRoutine, error: copyError } = await supabase
    .from('routines')
    .insert({
      trainer_id: trainerId,
      name: template.name,
      description: template.description,
      is_template: false,
      source_template_id: templateRoutineId,
    } as RoutineInsert)
    .select('id')
    .single();

  if (copyError || !copiedRoutine) throw copyError;

  // 4. Copy each routine_day
  for (const day of template.routine_days ?? []) {
    const { data: copiedDay, error: dayError } = await supabase
      .from('routine_days')
      .insert({
        routine_id: copiedRoutine.id,
        name: day.name,
        day_order: day.day_order,
        week_days: day.week_days,
        notes: day.notes,
      } as RoutineDayInsert)
      .select('id')
      .single();

    if (dayError) throw dayError;

    // 5. Copy each exercise
    if (day.routine_day_exercises?.length) {
      const exercises = (day.routine_day_exercises as RoutineDayExerciseRow[]).map((ex) => ({
        routine_day_id: copiedDay.id,
        exercise_id: ex.exercise_id,
        exercise_order: ex.exercise_order,
        sets: ex.sets,
        reps_min: ex.reps_min,
        reps_max: ex.reps_max,
        weight: ex.weight,
        rest_seconds: ex.rest_seconds,
        notes: ex.notes,
      }));

      const { error: exError } = await supabase
        .from('routine_day_exercises')
        .insert(exercises as RoutineDayExerciseInsert[]);

      if (exError) throw exError;
    }
  }

  // 6. Create the assignment record
  const { data: assignment, error: assignError } = await supabase
    .from('client_routine_assignments')
    .insert({
      client_id: clientId,
      routine_id: copiedRoutine.id,
      start_date: new Date().toISOString().split('T')[0],
      is_active: true,
    })
    .select('*')
    .single();

  if (assignError) throw assignError;
  return assignment as unknown as ClientRoutineAssignmentRow;
}

export async function finalizeAssignment(assignmentId: string): Promise<void> {
  const { error } = await supabase
    .from('client_routine_assignments')
    .update({
      is_active: false,
      end_date: new Date().toISOString().split('T')[0],
    })
    .eq('id', assignmentId)
    .eq('is_active', true);

  if (error) throw error;
}

export async function deleteAssignment(assignmentId: string): Promise<void> {
  const { error } = await supabase
    .from('client_routine_assignments')
    .delete()
    .eq('id', assignmentId)
    .eq('is_active', true);

  if (error) throw error;
}
