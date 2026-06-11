import type { PaginatedData, TrainerWithProfile } from '@fittrackpro/shared';
import { supabase } from '@/lib/supabase/client';

export async function fetchTrainers(
  page: number,
  perPage: number,
): Promise<PaginatedData<TrainerWithProfile>> {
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
    data: data as unknown as TrainerWithProfile[],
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
  max_clients_limit?: number;
}): Promise<TrainerWithProfile & { defaultPassword?: string }> {
  const { data: result, error } = await supabase.functions.invoke('create-trainer', {
    body: {
      email: data.email,
      name: data.name,
      speciality: data.speciality || null,
      max_clients_limit: data.max_clients_limit ?? 5,
    },
  });
  if (error) throw error;
  return result as unknown as TrainerWithProfile & { defaultPassword?: string };
}

export async function updateTrainer(data: {
  id: string;
  profile_id: string;
  name: string;
  is_active: boolean;
  speciality?: string;
  max_clients_limit: number;
}): Promise<TrainerWithProfile> {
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
      max_clients_limit: data.max_clients_limit,
    })
    .eq('id', data.id)
    .select('*, profiles(name, email, role)')
    .single();
  if (error) throw error;
  return trainer as unknown as TrainerWithProfile;
}

export async function deleteTrainer(id: string): Promise<void> {
  const { error } = await supabase.from('trainers').delete().eq('id', id);
  if (error) throw error;
}
