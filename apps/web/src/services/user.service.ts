import type { PaginatedData, UserRow } from '@fittrackpro/shared';
import { apiClient } from '@/lib/api-client';

export async function fetchUsers(page: number, perPage: number): Promise<PaginatedData<UserRow>> {
  return apiClient<PaginatedData<UserRow>>(`/users?page=${page}&per_page=${perPage}`);
}

export async function deleteUser(id: string): Promise<void> {
  return apiClient<void>(`/users/${id}`, { method: 'DELETE' });
}
