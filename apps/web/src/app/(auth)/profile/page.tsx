'use client';

import { Icon } from '@iconify/react';
import { Card, Chip } from '@heroui/react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { ChangePasswordForm } from '@/features/auth/components/change-password-form';
import { apiClient } from '@/lib/api-client';

interface SessionInfo {
  id: string;
  created_at: string;
  updated_at: string;
  aal: string | null;
  not_after: string | null;
  tag: string | null;
}

export default function ProfilePage() {
  const { user } = useAuth();

  const { data: sessions } = useQuery<SessionInfo[]>({
    queryKey: ['sessions', user?.id],
    queryFn: () => apiClient<SessionInfo[]>('/auth/sessions'),
    enabled: !!user?.id,
    refetchInterval: 30_000,
  });

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Perfil</h1>
        <p className="text-sm text-muted-foreground">Detalles de tu cuenta</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="w-full border border-border/50 shadow-sm animate-fade-in-up delay-100">
          <Card.Header className="flex-col items-start gap-1 pb-2">
            <Card.Title className="font-display">Información de la cuenta</Card.Title>
            <Card.Description>Gestiona los detalles de tu perfil</Card.Description>
          </Card.Header>
          <Card.Content className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <div className="size-14 rounded-full bg-accent/15 flex items-center justify-center text-accent text-xl font-semibold shrink-0">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
              </div>
            </div>
            <div className="space-y-3 pt-1 border-t border-border">
              <div>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Icon icon="lucide:mail" className="size-3" />
                  Email
                </p>
                <p className="text-sm font-medium">{user?.email}</p>
              </div>
            </div>
          </Card.Content>
        </Card>

        <div className="animate-fade-in-up delay-200">
          <ChangePasswordForm />
        </div>
      </div>

      <Card className="w-full border border-border/50 shadow-sm animate-fade-in-up delay-300">
        <Card.Header className="flex-col items-start gap-1 pb-2">
          <Card.Title className="font-display">Sesiones activas</Card.Title>
          <Card.Description>
            Dispositivos con acceso a tu cuenta (se actualiza cada 30s)
          </Card.Description>
        </Card.Header>
        <Card.Content>
          {!sessions ? (
            <p className="text-sm text-muted-foreground animate-pulse">Cargando sesiones…</p>
          ) : sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hay sesiones activas</p>
          ) : (
            <div className="divide-y divide-border">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded-full bg-accent/10 flex items-center justify-center shrink-0">
                      <Icon icon="lucide:smartphone" className="size-4 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{session.tag ?? 'Dispositivo'}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(session.created_at).toLocaleDateString('es', {
                          dateStyle: 'medium',
                        })}
                        {session.aal === 'aal2' ? ' · 2FA activado' : ''}
                      </p>
                    </div>
                  </div>
                  <Chip color={session.not_after ? 'warning' : 'success'} variant="soft" size="sm">
                    {session.not_after ? 'Por expirar' : 'Activa'}
                  </Chip>
                </div>
              ))}
            </div>
          )}
        </Card.Content>
      </Card>
    </div>
  );
}
