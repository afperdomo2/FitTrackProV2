import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';
import { fetchUsers, deleteUser } from '@/services/user.service';

const USERS_KEY = ['users'] as const;

interface UseUsersParams {
  page?: number;
  perPage?: number;
}

export function useUsers(params: UseUsersParams = {}) {
  const { page = 1, perPage = 20 } = params;
  return useQuery({
    queryKey: [...USERS_KEY, { page, perPage }],
    queryFn: () => fetchUsers(page, perPage),
    placeholderData: (prev) => prev,
  });
}

export function useDeleteUser() {
  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_KEY });
    },
  });
}
