import { ApiError } from '@fittrackpro/shared';
import { supabase } from '@/lib/supabase/client';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

export async function apiClient<T>(
  path: string,
  options?: RequestInit & { skipAuth?: boolean },
): Promise<T> {
  const { skipAuth, ...fetchOptions } = options ?? {};

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (!skipAuth) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.access_token) {
      headers['Authorization'] = `Bearer ${data.session.access_token}`;
    }
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...fetchOptions,
    headers: { ...headers, ...(fetchOptions.headers as Record<string, string>) },
  });

  if (res.status === 401 && !skipAuth) {
    await supabase.auth.signOut();
    if (typeof window !== 'undefined') {
      window.location.href = '/login?expired=true';
    }
    throw new ApiError(401, 'Sesión expirada');
  }

  const json = await res.json();

  if (!json.success) {
    throw new ApiError(res.status, json.message ?? 'Request failed');
  }

  return json.data as T;
}
