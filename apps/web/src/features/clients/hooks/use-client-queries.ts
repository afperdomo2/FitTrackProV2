import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';
import {
  fetchClients,
  fetchClient,
  fetchClientAssignments,
  createClient,
  updateClient,
  deleteClient,
} from '@/services/client.service';
import {
  assignRoutineToClient,
  finalizeAssignment,
  deleteAssignment,
} from '@/services/routine.service';

const CLIENTS_KEY = ['clients'] as const;
export const clientKey = (id: string) => [...CLIENTS_KEY, id] as const;
export const clientAssignmentsKey = (id: string) => [...clientKey(id), 'assignments'] as const;

interface UseClientsParams {
  page?: number;
  perPage?: number;
}

export function useClients(params: UseClientsParams = {}) {
  const { page = 1, perPage = 10 } = params;
  return useQuery({
    queryKey: [...CLIENTS_KEY, { page, perPage }],
    queryFn: () => fetchClients(page, perPage),
    placeholderData: (prev) => prev,
  });
}

export function useCreateClient() {
  return useMutation({
    mutationFn: (data: {
      email: string;
      name: string;
      goal?: string;
      fitness_level?: string;
      weight?: number;
      height?: number;
      birth_date?: string;
    }) => createClient(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLIENTS_KEY });
    },
  });
}

export function useUpdateClient() {
  return useMutation({
    mutationFn: (data: {
      id: string;
      name: string;
      is_active: boolean;
      goal?: string;
      fitness_level?: string;
      weight?: number;
      height?: number;
      birth_date?: string;
    }) => updateClient(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLIENTS_KEY });
    },
  });
}

export function useDeleteClient() {
  return useMutation({
    mutationFn: (id: string) => deleteClient(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CLIENTS_KEY });
    },
  });
}

// ── Client detail ─────────────────────────────────────────────────────────────

export function useClient(id: string | null) {
  return useQuery({
    queryKey: clientKey(id!),
    queryFn: () => fetchClient(id!),
    enabled: !!id,
    staleTime: 5_000,
  });
}

export function useClientAssignments(clientId: string | null) {
  return useQuery({
    queryKey: clientAssignmentsKey(clientId!),
    queryFn: () => fetchClientAssignments(clientId!),
    enabled: !!clientId,
    staleTime: 5_000,
  });
}

// ── Assignment mutations ──────────────────────────────────────────────────────

export function useAssignRoutine(clientId: string) {
  return useMutation({
    mutationFn: (templateRoutineId: string) =>
      assignRoutineToClient(clientId, templateRoutineId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientAssignmentsKey(clientId) });
    },
  });
}

export function useFinalizeAssignment(clientId: string) {
  return useMutation({
    mutationFn: (assignmentId: string) => finalizeAssignment(assignmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientAssignmentsKey(clientId) });
    },
  });
}

export function useDeleteAssignment(clientId: string) {
  return useMutation({
    mutationFn: (assignmentId: string) => deleteAssignment(assignmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientAssignmentsKey(clientId) });
    },
  });
}
