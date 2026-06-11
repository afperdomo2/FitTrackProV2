import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';
import {
  fetchTrainers,
  createTrainer,
  updateTrainer,
  deleteTrainer,
} from '@/services/trainer.service';

const TRAINERS_KEY = ['trainers'] as const;

interface UseTrainersParams {
  page?: number;
  perPage?: number;
}

export function useTrainers(params: UseTrainersParams = {}) {
  const { page = 1, perPage = 10 } = params;
  return useQuery({
    queryKey: [...TRAINERS_KEY, { page, perPage }],
    queryFn: () => fetchTrainers(page, perPage),
    placeholderData: (prev) => prev,
  });
}

export function useCreateTrainer() {
  return useMutation({
    mutationFn: (data: {
      email: string;
      name: string;
      speciality?: string;
      max_clients_limit?: number;
    }) => createTrainer(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TRAINERS_KEY });
    },
  });
}

export function useUpdateTrainer() {
  return useMutation({
    mutationFn: (data: {
      id: string;
      profile_id: string;
      name: string;
      is_active: boolean;
      speciality?: string;
      max_clients_limit: number;
    }) => updateTrainer(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TRAINERS_KEY });
    },
  });
}

export function useDeleteTrainer() {
  return useMutation({
    mutationFn: (id: string) => deleteTrainer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TRAINERS_KEY });
    },
  });
}
