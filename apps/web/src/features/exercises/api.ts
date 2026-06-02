import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';
import {
  fetchExercises,
  fetchExercise,
  createExercise as serviceCreateExercise,
  updateExercise as serviceUpdateExercise,
  deleteExercise as serviceDeleteExercise,
} from '@/services/exercise.service';

const EXERCISES_KEY = ['exercises'] as const;

interface UseExercisesParams {
  page?: number;
  perPage?: number;
  search?: string;
  muscleGroup?: string;
  isActive?: string;
}

export function useExercises(params: UseExercisesParams = {}) {
  const { page = 1, perPage = 20, search = '', muscleGroup = '', isActive } = params;
  return useQuery({
    queryKey: [...EXERCISES_KEY, { page, perPage, search, muscleGroup, isActive }],
    queryFn: () => fetchExercises({ page, perPage, search, muscleGroup, isActive }),
    placeholderData: (prev) => prev,
  });
}

export function useExercise(id: string | null) {
  return useQuery({
    queryKey: [...EXERCISES_KEY, id],
    queryFn: () => fetchExercise(id!),
    enabled: !!id,
    staleTime: 0,
  });
}

export function useCreateExercise() {
  return useMutation({
    mutationFn: (data: {
      name: string;
      description?: string | null;
      muscle_group: string;
      secondary_muscles?: string[];
      equipment?: string | null;
      video_url?: string | null;
      image_url?: string | null;
    }) => serviceCreateExercise(sanitizeExerciseData(data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXERCISES_KEY });
    },
  });
}

export function useUpdateExercise() {
  return useMutation({
    mutationFn: (data: {
      id: string;
      name: string;
      is_active: boolean;
      description?: string | null;
      muscle_group: string;
      secondary_muscles?: string[];
      equipment?: string | null;
      video_url?: string | null;
      image_url?: string | null;
    }) => {
      const { id, ...rest } = data;
      return serviceUpdateExercise(id, sanitizeExerciseData(rest));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXERCISES_KEY });
    },
  });
}

export function useDeleteExercise() {
  return useMutation({
    mutationFn: (id: string) => serviceDeleteExercise(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EXERCISES_KEY });
    },
  });
}

function sanitizeExerciseData<T extends Record<string, unknown>>(data: T): T {
  const result: Record<string, unknown> = { ...data };
  for (const key of ['description', 'equipment', 'video_url', 'image_url']) {
    if (!result[key] || result[key] === '') {
      result[key] = null;
    }
  }
  return result as T;
}
