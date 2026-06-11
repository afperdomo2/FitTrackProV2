import type { PaginatedData, ClientRow } from '@fittrackpro/shared';
import { apiClient } from '@/lib/api-client';

export async function fetchClients(
  page: number,
  perPage: number,
): Promise<PaginatedData<ClientRow>> {
  return apiClient<PaginatedData<ClientRow>>(`/clients?page=${page}&per_page=${perPage}`);
}

export async function createClient(data: {
  email: string;
  name: string;
  goal?: string;
  fitness_level?: string;
  weight?: string;
  height?: string;
  birth_date?: string;
}): Promise<ClientRow> {
  return apiClient<ClientRow>('/clients', {
    method: 'POST',
    body: JSON.stringify(sanitizeClientData(data)),
  });
}

export async function updateClient(data: {
  id: string;
  name: string;
  is_active: boolean;
  goal?: string;
  fitness_level?: string;
  weight?: string;
  height?: string;
  birth_date?: string;
}): Promise<ClientRow> {
  return apiClient<ClientRow>(`/clients/${data.id}`, {
    method: 'PUT',
    body: JSON.stringify(sanitizeClientData(data)),
  });
}

export async function deleteClient(id: string): Promise<void> {
  return apiClient<void>(`/clients/${id}`, { method: 'DELETE' });
}

function sanitizeClientData(data: Record<string, unknown>) {
  const result: Record<string, unknown> = { ...data };
  for (const key of ['goal', 'fitness_level', 'weight', 'height', 'birth_date']) {
    if (!result[key] || result[key] === '') {
      result[key] = null;
    }
  }
  if ('weight' in result && result.weight !== null) {
    result.weight = Number(result.weight);
  }
  if ('height' in result && result.height !== null) {
    result.height = Number(result.height);
  }
  return result;
}
