import { supabase } from '@/lib/supabase/client';

export async function getToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function removeToken(): Promise<void> {
  await supabase.auth.signOut();
}
