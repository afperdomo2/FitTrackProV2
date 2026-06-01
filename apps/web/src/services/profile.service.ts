import { supabase } from '@/lib/supabase/client';
import type { ProfileRow, ProfileInsert, ProfileUpdate } from '@fittrackpro/shared';

export async function getProfile(userId: string): Promise<ProfileRow | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) return null;
  return data;
}

export async function createProfile(
  userId: string,
  name: string,
  role: ProfileInsert['role'],
  email: string,
): Promise<ProfileRow> {
  const { data, error } = await supabase
    .from('profiles')
    .insert({ id: userId, name, role, email })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateProfile(userId: string, updates: ProfileUpdate): Promise<ProfileRow> {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}
