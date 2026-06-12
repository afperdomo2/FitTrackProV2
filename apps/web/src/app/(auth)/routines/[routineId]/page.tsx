'use client';

import { use } from 'react';
import { Button, Card, Skeleton } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { RoleGuard } from '@/components/ui/role-guard';
import { RoutineBasicForm } from '@/features/routines/components/routine-basic-form';
import { RoutineDayList } from '@/features/routines/components/routine-day-list';
import { useRoutine, useUpdateRoutine } from '@/features/routines/hooks/use-routine-queries';
import type { RoutineFormData } from '@/features/routines/validators';

interface RoutineDetailPageProps {
  params: Promise<{ routineId: string }>;
}

export default function RoutineDetailPage({ params }: RoutineDetailPageProps) {
  const { routineId } = use(params);
  const router = useRouter();
  const { data: routine, isLoading } = useRoutine(routineId);
  const updateRoutine = useUpdateRoutine();

  const handleUpdate = async (data: RoutineFormData) => {
    await updateRoutine.mutateAsync({
      id: routineId,
      name: data.name,
      description: data.description || null,
    });
    toast.success('Rutina actualizada');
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
          <div className="min-w-0">
            {isLoading ? (
              <Skeleton className="h-8 w-48 rounded-md" />
            ) : (
              <>
                <h1 className="text-2xl font-display font-bold tracking-tight truncate">
                  {routine?.name}
                </h1>
                <p className="text-sm text-muted-foreground">Editar rutina</p>
              </>
            )}
          </div>
        </div>

        {/* Two-column layout */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left: basic info */}
          <Card className="w-full border border-border/50 shadow-sm animate-fade-in-up delay-100 self-start">
            <Card.Header className="flex-col items-start gap-1 pb-2">
              <Card.Title className="font-display">Información básica</Card.Title>
              <Card.Description>Nombre y descripción de la rutina</Card.Description>
            </Card.Header>
            <Card.Content>
              {isLoading ? (
                <div className="flex flex-col gap-4">
                  <Skeleton className="h-10 w-full rounded-lg" />
                  <Skeleton className="h-20 w-full rounded-lg" />
                  <Skeleton className="h-9 w-28 rounded-lg self-end" />
                </div>
              ) : (
                <RoutineBasicForm
                  defaultValues={{
                    name: routine?.name ?? '',
                    description: routine?.description ?? '',
                  }}
                  onSubmit={handleUpdate}
                  isSubmitting={updateRoutine.isPending}
                  submitLabel="Guardar cambios"
                />
              )}
            </Card.Content>
          </Card>

          {/* Right: days */}
          <div className="animate-fade-in-up delay-200">
            {isLoading ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-6 w-44 rounded-md" />
                  <Skeleton className="h-8 w-28 rounded-lg" />
                </div>
                {[0, 1].map((i) => (
                  <Skeleton key={i} className="h-14 w-full rounded-xl" />
                ))}
              </div>
            ) : (
              <RoutineDayList days={routine?.routine_days ?? []} routineId={routineId} />
            )}
          </div>
        </div>
      </div>
    </RoleGuard>
  );
}
