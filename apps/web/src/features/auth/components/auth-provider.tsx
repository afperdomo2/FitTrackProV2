'use client';

import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from '@fittrackpro/shared';
import type { LoginRequest, RegisterRequest, LoginResponse } from '@fittrackpro/shared';
import { supabase } from '@/lib/supabase/client';
import { getProfile } from '@/services/profile.service';
import { useLogin, useRegister, useLogout } from '../hooks/use-auth-mutations';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  mustChangePassword: boolean;
  login: (data: LoginRequest) => Promise<LoginResponse>;
  register: (data: RegisterRequest) => Promise<LoginResponse>;
  logout: () => Promise<void>;
  updateToken: (token: string) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loginMutation = useLogin();
  const registerMutation = useRegister();
  const logoutMutation = useLogout();

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        setTokenState(session.access_token);
        const profile = await getProfile(session.user.id).catch(() => null);
        if (profile) {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            name: profile.name,
            role: profile.role,
          });
          setMustChangePassword(profile.must_change_password);
        }
      }
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        setTokenState(session.access_token);
        const profile = await getProfile(session.user.id).catch(() => null);
        if (profile) {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            name: profile.name,
            role: profile.role,
          });
          setMustChangePassword(profile.must_change_password);
        }
      } else {
        setUser(null);
        setTokenState(null);
        setMustChangePassword(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = useCallback(
    async (data: LoginRequest) => {
      const result = await loginMutation.mutateAsync(data);
      return result;
    },
    [loginMutation],
  );

  const register = useCallback(
    async (data: RegisterRequest) => {
      const result = await registerMutation.mutateAsync(data);
      return result;
    },
    [registerMutation],
  );

  const logout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync(undefined);
    } catch {
      // Ignorar errores — siempre limpiar estado local
    } finally {
      setUser(null);
      setTokenState(null);
      setMustChangePassword(false);
    }
  }, [logoutMutation]);

  const updateToken = useCallback(async (newToken: string) => {
    const { data: sessionData } = await supabase.auth.getSession();
    const { data, error } = await supabase.auth.setSession({
      access_token: newToken,
      refresh_token: sessionData?.session?.refresh_token ?? '',
    });
    if (!error && data.session) {
      setTokenState(data.session.access_token);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: !!user && !!token,
      isLoading,
      mustChangePassword,
      login,
      register,
      logout,
      updateToken,
    }),
    [user, token, isLoading, mustChangePassword, login, register, logout, updateToken],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
