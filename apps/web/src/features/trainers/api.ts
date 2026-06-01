import { useMutation, useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase/client';
import { queryClient } from '@/lib/query-client';
import type { TrainerRow, TrainerListResponse } from './types';

const TRAINERS_KEY = ['trainers'] as const;

interface UseTrainersParams {
  page?: number;
  perPage?: number;
}

export function useTrainers(params: UseTrainersParams = {}) {
  const { page = 1, perPage = 20 } = params;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  return useQuery({
    queryKey: [...TRAINERS_KEY, { page, perPage }],
    queryFn: async () => {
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
      } satisfies TrainerListResponse;
    },
    placeholderData: (prev) => prev,
  });
}

export function useCreateTrainer() {
  return useMutation({
    mutationFn: async (data: { email: string; name: string; speciality?: string }) => {
      const { data: result, error } = await supabase.functions.invoke('create-trainer', {
        body: {
          email: data.email,
          name: data.name,
          speciality: data.speciality || null,
          redirectTo: `${window.location.origin}/login`,
        },
      });
      if (error) throw error;
      return result as unknown as TrainerRow;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TRAINERS_KEY });
    },
  });
}

export function useUpdateTrainer() {
  return useMutation({
    mutationFn: async (data: {
      id: string;
      profile_id: string;
      name: string;
      is_active: boolean;
      speciality?: string;
    }) => {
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
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TRAINERS_KEY });
    },
  });
}

export function useDeleteTrainer() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('trainers').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TRAINERS_KEY });
    },
  });
}
