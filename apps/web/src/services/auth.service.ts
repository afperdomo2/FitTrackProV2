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

export async function changePassword(
  oldPassword: string,
  newPassword: string,
  email: string,
): Promise<{ token: string }> {
  const { error: reauthError } = await supabase.auth.signInWithPassword({
    email,
    password: oldPassword,
  });
  if (reauthError) throw new Error('La contraseña actual es incorrecta');

  let token: string | undefined;

  try {
    const { data: sessionData } = await Promise.race([
      supabase.auth.getSession(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000)),
    ]);
    token = sessionData?.session?.access_token;
  } catch {
    // fallback to localStorage
  }

  if (!token && typeof window !== 'undefined') {
    try {
      const storageKey = Object.keys(localStorage).find(
        (k) => k.startsWith('sb-') && k.endsWith('-auth-token'),
      );
      if (storageKey) {
        const parsed = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
        token = parsed?.access_token;
      }
    } catch {
      // ignore
    }
  }

  if (!token) throw new Error('No hay sesión activa');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/user`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      },
      body: JSON.stringify({ password: newPassword }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.msg || err.error || 'Error al cambiar contraseña');
    }

    return { token };
  } finally {
    clearTimeout(timeout);
  }
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
