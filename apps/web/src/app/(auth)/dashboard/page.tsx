'use client';

import { Card, Chip } from '@heroui/react';
import { useAuth } from '@/features/auth/hooks/use-auth';

export default function DashboardPage() {
  const { user, token, isAuthenticated, isLoading, mustChangePassword } = useAuth();

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Bienvenido de nuevo, {user?.name}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border border-border/50 shadow-sm animate-fade-in-up delay-100">
          <Card.Header>
            <Card.Title>Rol</Card.Title>
            <Card.Description>Tu nivel de acceso actual</Card.Description>
          </Card.Header>
          <Card.Content>
            <Chip color="accent" variant="soft">
              {user?.role}
            </Chip>
          </Card.Content>
        </Card>

        <Card className="border border-border/50 shadow-sm animate-fade-in-up delay-200">
          <Card.Header>
            <Card.Title>Email</Card.Title>
            <Card.Description>Tu correo registrado</Card.Description>
          </Card.Header>
          <Card.Content>
            <p className="text-sm">{user?.email}</p>
          </Card.Content>
        </Card>

        <Card className="border border-border/50 shadow-sm animate-fade-in-up delay-300">
          <Card.Header>
            <Card.Title>Estado de la sesión</Card.Title>
            <Card.Description>Información de autenticación</Card.Description>
          </Card.Header>
          <Card.Content className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Autenticado</span>
              <Chip color={isAuthenticated ? 'success' : 'danger'} variant="soft" size="sm">
                {isAuthenticated ? 'Sí' : 'No'}
              </Chip>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Token</span>
              <Chip color={token ? 'success' : 'danger'} variant="soft" size="sm">
                {token ? 'Presente' : 'Ausente'}
              </Chip>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Cargando</span>
              <Chip color={isLoading ? 'warning' : 'success'} variant="soft" size="sm">
                {isLoading ? 'Sí' : 'No'}
              </Chip>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Debe cambiar contraseña</span>
              <Chip color={mustChangePassword ? 'warning' : 'success'} variant="soft" size="sm">
                {mustChangePassword ? 'Sí' : 'No'}
              </Chip>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">ID del usuario</span>
              <p className="text-xs font-mono text-muted-foreground truncate max-w-[200px]">
                {user?.id}
              </p>
            </div>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}
