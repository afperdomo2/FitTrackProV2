import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';
import { fetchClients, createClient, updateClient, deleteClient } from '@/services/client.service';

const CLIENTS_KEY = ['clients'] as const;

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
