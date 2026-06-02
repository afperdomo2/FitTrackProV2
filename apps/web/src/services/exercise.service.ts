import { supabase } from '@/lib/supabase/client';
import type { ExerciseRow } from '@/features/exercises/types';

export interface ExerciseListParams {
  page: number;
  perPage: number;
  search?: string;
  muscleGroup?: string;
  isActive?: string;
}

export interface ExerciseListResponse {
  data: ExerciseRow[];
  meta: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

export async function fetchExercises(params: ExerciseListParams): Promise<ExerciseListResponse> {
  const { page, perPage, search, muscleGroup, isActive } = params;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  let query = supabase
    .from('exercises')
    .select('*', { count: 'exact' })
    .order('name', { ascending: true })
    .range(from, to);

  if (search) {
    query = query.ilike('name', `%${search}%`);
  }
  if (muscleGroup) {
    query = query.eq('muscle_group', muscleGroup);
  }
  if (isActive === 'true') {
    query = query.eq('is_active', true);
  } else if (isActive === 'false') {
    query = query.eq('is_active', false);
  }

  const { data, count, error } = await query;

  if (error) throw error;

  const total = count ?? 0;

  return {
    data: data as unknown as ExerciseRow[],
    meta: {
      page,
      per_page: perPage,
      total,
      total_pages: Math.ceil(total / perPage),
    },
  };
}

export async function fetchExercise(id: string): Promise<ExerciseRow> {
  const { data, error } = await supabase.from('exercises').select('*').eq('id', id).single();

  if (error) throw error;
  return data as unknown as ExerciseRow;
}

export async function createExercise(data: {
  name: string;
  muscle_group: string;
  description?: string | null;
  secondary_muscles?: string[];
  equipment?: string | null;
  video_url?: string | null;
  image_url?: string | null;
}): Promise<ExerciseRow> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) throw new Error('No autenticado');

  const { data: trainer, error: trainerError } = await supabase
    .from('trainers')
    .select('id')
    .eq('profile_id', userData.user.id)
    .single();

  if (trainerError || !trainer) throw new Error('No tienes un perfil de entrenador');

  const payload = {
    trainer_id: trainer.id,
    name: data.name,
    muscle_group: data.muscle_group,
    description: data.description ?? null,
    secondary_muscles: (data.secondary_muscles ?? []).length > 0 ? data.secondary_muscles : null,
    equipment: data.equipment ?? null,
    video_url: data.video_url ?? null,
    image_url: data.image_url ?? null,
  };

  const { data: exercise, error } = await supabase
    .from('exercises')
    .insert(payload)
    .select('*')
    .single();

  if (error) throw error;
  return exercise as unknown as ExerciseRow;
}

export async function updateExercise(
  id: string,
  data: {
    name?: string;
    is_active?: boolean;
    description?: string | null;
    muscle_group?: string;
    secondary_muscles?: string[];
    equipment?: string | null;
    video_url?: string | null;
    image_url?: string | null;
  },
): Promise<ExerciseRow> {
  const payload: Record<string, unknown> = {};

  if (data.name !== undefined) payload.name = data.name;
  if (data.is_active !== undefined) payload.is_active = data.is_active;
  if (data.muscle_group !== undefined) payload.muscle_group = data.muscle_group;
  payload.description = data.description ?? null;
  payload.equipment = data.equipment ?? null;
  payload.video_url = data.video_url ?? null;
  payload.image_url = data.image_url ?? null;
  if (data.secondary_muscles !== undefined) {
    payload.secondary_muscles = data.secondary_muscles.length > 0 ? data.secondary_muscles : null;
  }

  const { data: exercise, error } = await supabase
    .from('exercises')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return exercise as unknown as ExerciseRow;
}

export async function deleteExercise(id: string): Promise<void> {
  const { error } = await supabase.from('exercises').delete().eq('id', id);
  if (error) throw error;
}
