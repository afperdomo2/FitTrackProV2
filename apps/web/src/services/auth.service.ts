import { supabase } from '@/lib/supabase/client';
import { getProfile } from './profile.service';
import type { User, LoginResponse } from '@fittrackpro/shared';

export async function signIn(email: string, password: string): Promise<LoginResponse> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (!data.session) throw new Error('No se pudo iniciar sesión');

  const profile = await getProfile(data.user.id);

  const user: User = {
    id: data.user.id,
    email: data.user.email!,
    name: profile?.name ?? data.user.email!,
    role: profile?.role ?? 'client',
  };

  return {
    token: data.session.access_token,
    must_change_password: profile?.must_change_password ?? false,
    user,
  };
}

export async function signUp(
  email: string,
  password: string,
  name: string,
): Promise<LoginResponse> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  });
  if (error) throw error;
  if (!data.user) throw new Error('No se pudo crear la cuenta');

  const { createProfile } = await import('./profile.service');
  const profile = await createProfile(data.user.id, name, 'client', email);

  const user: User = {
    id: data.user.id,
    email: data.user.email!,
    name: profile.name,
    role: profile.role,
  };

  return {
    token: data.session?.access_token ?? '',
    must_change_password: false,
    user,
  };
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
