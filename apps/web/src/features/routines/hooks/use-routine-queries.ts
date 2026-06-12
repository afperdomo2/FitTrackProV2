import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';
import {
  fetchRoutines,
  fetchRoutine,
  createRoutine as svcCreateRoutine,
  updateRoutine as svcUpdateRoutine,
  deleteRoutine as svcDeleteRoutine,
  createRoutineDay as svcCreateRoutineDay,
  updateRoutineDay as svcUpdateRoutineDay,
  deleteRoutineDay as svcDeleteRoutineDay,
  createRoutineDayExercise as svcCreateExercise,
  updateRoutineDayExercise as svcUpdateExercise,
  deleteRoutineDayExercise as svcDeleteExercise,
} from '@/services/routine.service';
import { PER_PAGE } from '../constants';

export const ROUTINES_KEY = ['routines'] as const;
export const routineKey = (id: string) => [...ROUTINES_KEY, id] as const;

// ── Queries ───────────────────────────────────────────────────────────────────

interface UseRoutinesParams {
  page?: number;
  search?: string;
}

export function useRoutines(params: UseRoutinesParams = {}) {
  const { page = 1, search = '' } = params;
  return useQuery({
    queryKey: [...ROUTINES_KEY, { page, perPage: PER_PAGE, search }],
    queryFn: () => fetchRoutines({ page, perPage: PER_PAGE, search }),
    placeholderData: (prev) => prev,
  });
}

export function useRoutine(id: string | null) {
  return useQuery({
    queryKey: routineKey(id!),
    queryFn: () => fetchRoutine(id!),
    enabled: !!id,
    staleTime: 5_000,
  });
}

// ── Routine mutations ─────────────────────────────────────────────────────────

export function useCreateRoutine() {
  return useMutation({
    mutationFn: (data: { name: string; description?: string | null }) => svcCreateRoutine(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ROUTINES_KEY }),
  });
}

export function useUpdateRoutine() {
  return useMutation({
    mutationFn: (data: { id: string; name?: string; description?: string | null }) => {
      const { id, ...rest } = data;
      return svcUpdateRoutine(id, rest);
    },
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ROUTINES_KEY });
      queryClient.invalidateQueries({ queryKey: routineKey(vars.id) });
    },
  });
}

export function useDeleteRoutine() {
  return useMutation({
    mutationFn: (id: string) => svcDeleteRoutine(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ROUTINES_KEY }),
  });
}

// ── Routine Day mutations ─────────────────────────────────────────────────────

export function useCreateRoutineDay(routineId: string) {
  return useMutation({
    mutationFn: (data: {
      name: string;
      day_order: number;
      week_days: number[];
      notes?: string | null;
    }) => svcCreateRoutineDay({ routine_id: routineId, ...data }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: routineKey(routineId) }),
  });
}

export function useUpdateRoutineDay(routineId: string) {
  return useMutation({
    mutationFn: (data: {
      id: string;
      name?: string;
      day_order?: number;
      week_days?: number[];
      notes?: string | null;
    }) => {
      const { id, ...rest } = data;
      return svcUpdateRoutineDay(id, rest);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: routineKey(routineId) }),
  });
}

export function useDeleteRoutineDay(routineId: string) {
  return useMutation({
    mutationFn: (dayId: string) => svcDeleteRoutineDay(dayId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: routineKey(routineId) }),
  });
}

// ── Routine Day Exercise mutations ────────────────────────────────────────────

export function useCreateRoutineDayExercise(routineId: string) {
  return useMutation({
    mutationFn: (data: {
      routine_day_id: string;
      exercise_id: string;
      exercise_order: number;
      sets: number;
      reps_min?: number | null;
      reps_max?: number | null;
      weight?: number | null;
      rest_seconds?: number | null;
      notes?: string | null;
    }) => svcCreateExercise(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: routineKey(routineId) }),
  });
}

export function useUpdateRoutineDayExercise(routineId: string) {
  return useMutation({
    mutationFn: (data: {
      id: string;
      sets?: number;
      reps_min?: number | null;
      reps_max?: number | null;
      weight?: number | null;
      rest_seconds?: number | null;
      notes?: string | null;
      exercise_order?: number;
    }) => {
      const { id, ...rest } = data;
      return svcUpdateExercise(id, rest);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: routineKey(routineId) }),
  });
}

export function useDeleteRoutineDayExercise(routineId: string) {
  return useMutation({
    mutationFn: (exerciseId: string) => svcDeleteExercise(exerciseId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: routineKey(routineId) }),
  });
}
