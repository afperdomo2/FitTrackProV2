'use client';

import { Button, Card } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { RoleGuard } from '@/components/ui/role-guard';
import { RoutineBasicForm } from '@/features/routines/components/routine-basic-form';
import { useCreateRoutine } from '@/features/routines/hooks/use-routine-queries';
import type { RoutineFormData } from '@/features/routines/validators';

export default function NuevaRutinaPage() {
  const router = useRouter();
  const createRoutine = useCreateRoutine();

  const handleSubmit = async (data: RoutineFormData) => {
    const routine = await createRoutine.mutateAsync({
      name: data.name,
      description: data.description || null,
    });
    toast.success('Rutina creada');
    router.replace(`/routines/${routine.id}`);
  };

  return (
    <RoleGuard roles="trainer">
      <div className="space-y-6 animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onPress={() => router.push('/routines')}
            aria-label="Volver a rutinas"
          >
            <Icon icon="lucide:arrow-left" className="size-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-display font-bold tracking-tight">Nueva rutina</h1>
            <p className="text-sm text-muted-foreground">
              Crea una plantilla de entrenamiento para asignar a clientes
            </p>
          </div>
        </div>

        {/* Form card */}
        <Card className="w-full max-w-lg border border-border/50 shadow-sm animate-fade-in-up delay-100">
          <Card.Header className="flex-col items-start gap-1 pb-2">
            <Card.Title className="font-display">Información básica</Card.Title>
            <Card.Description>
              Después de crear la rutina podrás agregar días y ejercicios
            </Card.Description>
          </Card.Header>
          <Card.Content>
            <RoutineBasicForm
              onSubmit={handleSubmit}
              isSubmitting={createRoutine.isPending}
              submitLabel="Crear rutina"
            />
          </Card.Content>
        </Card>
      </div>
    </RoleGuard>
  );
}
