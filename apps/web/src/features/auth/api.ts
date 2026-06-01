import { useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';
import { supabase } from '@/lib/supabase/client';
import { signIn, signUp, signOut } from '@/services/auth.service';
import type { LoginRequest, RegisterRequest } from './types';

export function useLogin() {
  return useMutation({
    mutationFn: (data: LoginRequest) => signIn(data.email, data.password),
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (data: RegisterRequest) => signUp(data.email, data.password, data.name),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: async (data: { old_password: string; new_password: string }) => {
      const { error } = await supabase.auth.updateUser({
        password: data.new_password,
      });
      if (error) throw error;
      const { data: sessionData } = await supabase.auth.getSession();
      return { token: sessionData.session?.access_token ?? '' };
    },
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: async () => {
      await signOut();
      queryClient.clear();
    },
  });
}
