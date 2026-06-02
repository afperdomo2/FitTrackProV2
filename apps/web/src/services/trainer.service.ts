import type { Role } from '@fittrackpro/shared';
import { supabase } from '@/lib/supabase/client';

export interface TrainerRow {
  id: string;
  profile_id: string;
  is_active: boolean;
  speciality: string | null;
  created_at: string;
  updated_at: string;
  profiles: {
    name: string;
    email: string;
    role: Role;
  };
}

export interface TrainerListResponse {
  data: TrainerRow[];
  meta: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

export async function fetchTrainers(
  page: number,
  perPage: number,
): Promise<TrainerListResponse> {
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const { data, count, error } = await supabase
    .from('trainers')
    .select('*, profiles(name, email, role)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) throw error;

  const total = count ?? 0;

  return {
    data: data as unknown as TrainerRow[],
    meta: {
      page,
      per_page: perPage,
      total,
      total_pages: Math.ceil(total / perPage),
    },
  };
}

export async function createTrainer(data: {
  email: string;
  name: string;
  speciality?: string;
}): Promise<TrainerRow & { defaultPassword?: string }> {
  const { data: result, error } = await supabase.functions.invoke('create-trainer', {
    body: {
      email: data.email,
      name: data.name,
      speciality: data.speciality || null,
    },
  });
  if (error) throw error;
  return result as unknown as TrainerRow & { defaultPassword?: string };
}

export async function updateTrainer(data: {
  id: string;
  profile_id: string;
  name: string;
  is_active: boolean;
  speciality?: string;
}): Promise<TrainerRow> {
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ name: data.name })
    .eq('id', data.profile_id);
  if (profileError) throw profileError;

  const { data: trainer, error } = await supabase
    .from('trainers')
    .update({
      is_active: data.is_active,
      speciality: data.speciality || null,
    })
    .eq('id', data.id)
    .select('*, profiles(name, email, role)')
    .single();
  if (error) throw error;
  return trainer as unknown as TrainerRow;
}

export async function deleteTrainer(id: string): Promise<void> {
  const { error } = await supabase.from('trainers').delete().eq('id', id);
  if (error) throw error;
}
