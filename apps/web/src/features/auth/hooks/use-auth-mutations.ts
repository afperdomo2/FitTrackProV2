import { useMutation } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';
import { signIn, signUp, signOut, changePassword } from '@/services/auth.service';
import type { LoginRequest, RegisterRequest } from '@fittrackpro/shared';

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
    mutationFn: (data: { old_password: string; new_password: string; email: string }) =>
      changePassword(data.old_password, data.new_password, data.email),
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: async () => {
      await signOut();
      queryClient.clear();
    },
    retry: false,
  });
}
