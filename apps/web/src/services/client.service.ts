import type { PaginatedData, ClientWithProfile, ClientAssignmentWithRoutine } from '@fittrackpro/shared';
import { supabase } from '@/lib/supabase/client';

export async function fetchClient(id: string): Promise<ClientWithProfile> {
  const { data, error } = await supabase
    .from('clients')
    .select('*, profiles(name, email, role)')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data as unknown as ClientWithProfile;
}

export async function fetchClientAssignments(
  clientId: string,
): Promise<ClientAssignmentWithRoutine[]> {
  const { data, error } = await supabase
    .from('client_routine_assignments')
    .select(
      `*,
      routines (
        *,
        routine_days (
          *,
          routine_day_exercises (
            *,
            exercises ( id, name, muscle_group )
          )
        )
      ),
      clients!inner ( id, profiles ( name ) )
    `,
    )
    .eq('client_id', clientId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as unknown as ClientAssignmentWithRoutine[];
}

export async function fetchClients(
  page: number,
  perPage: number,
): Promise<PaginatedData<ClientWithProfile>> {
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const { data, count, error } = await supabase
    .from('clients')
    .select('*, profiles(name, email, role)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) throw error;

  const total = count ?? 0;

  return {
    data: data as unknown as ClientWithProfile[],
    meta: {
      page,
      per_page: perPage,
      total,
      total_pages: Math.ceil(total / perPage),
    },
  };
}

export async function createClient(data: {
  email: string;
  name: string;
  goal?: string;
  fitness_level?: string;
  weight?: number;
  height?: number;
  birth_date?: string;
}): Promise<ClientWithProfile & { defaultPassword?: string }> {
  const { data: result, error } = await supabase.functions.invoke('create-client', {
    body: {
      email: data.email,
      name: data.name,
      goal: data.goal || null,
      fitness_level: data.fitness_level || null,
      weight: data.weight ?? null,
      height: data.height ?? null,
      birth_date: data.birth_date || null,
    },
  });
  if (error) throw error;
  return result as unknown as ClientWithProfile & { defaultPassword?: string };
}

export async function updateClient(data: {
  id: string;
  name: string;
  is_active: boolean;
  goal?: string;
  fitness_level?: string;
  weight?: number;
  height?: number;
  birth_date?: string;
}): Promise<ClientWithProfile> {
  const { data: existing } = await supabase
    .from('clients')
    .select('profile_id')
    .eq('id', data.id)
    .single();

  const { error: profileError } = await supabase
    .from('profiles')
    .update({ name: data.name })
    .eq('id', existing?.profile_id ?? '');
  if (profileError) throw profileError;

  const { data: client, error } = await supabase
    .from('clients')
    .update({
      is_active: data.is_active,
      goal: data.goal || null,
      fitness_level: data.fitness_level || null,
      weight: data.weight ?? null,
      height: data.height ?? null,
      birth_date: data.birth_date || null,
    })
    .eq('id', data.id)
    .select('*, profiles(name, email, role)')
    .single();
  if (error) throw error;
  return client as unknown as ClientWithProfile;
}

export async function deleteClient(id: string): Promise<void> {
  const { error } = await supabase.from('clients').delete().eq('id', id);
  if (error) throw error;
}
