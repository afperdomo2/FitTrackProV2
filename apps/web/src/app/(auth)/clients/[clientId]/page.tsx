'use client';

import { use } from 'react';
import { Button, Card, Chip, Skeleton } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { RoleGuard } from '@/components/ui/role-guard';
import { ClientForm } from '@/features/clients/components/client-form';
import { ActiveRoutineSection } from '@/features/clients/components/active-routine-section';
import { AssignmentHistory } from '@/features/clients/components/assignment-history';
import { AssignRoutineDrawer } from '@/features/clients/components/assign-routine-drawer';
import {
  useClient,
  useClientAssignments,
  useAssignRoutine,
  useFinalizeAssignment,
} from '@/features/clients/hooks/use-client-queries';

interface ClientDetailPageProps {
  params: Promise<{ clientId: string }>;
}

function calculateAge(birthDate: string | null): number | null {
  if (!birthDate) return null;
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export default function ClientDetailPage({ params }: ClientDetailPageProps) {
  const { clientId } = use(params);
  const router = useRouter();
  const { data: client, isLoading: clientLoading } = useClient(clientId);
  const { data: assignments, isLoading: assignmentsLoading } = useClientAssignments(clientId);
  const assignRoutine = useAssignRoutine(clientId);
  const finalizeAssignment = useFinalizeAssignment(clientId);

  const [assignDrawerOpen, setAssignDrawerOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const assignmentsList = assignments ?? [];
  const activeAssignment = assignmentsList.find((a) => a.is_active) ?? null;
  const pastAssignments = assignmentsList.filter((a) => !a.is_active);

  const handleAssign = async (routineId: string) => {
    await assignRoutine.mutateAsync(routineId);
    toast.success('Rutina asignada');
  };

  const handleFinalize = async (assignmentId: string) => {
    await finalizeAssignment.mutateAsync(assignmentId);
    toast.success('Rutina finalizada');
  };

  const age = calculateAge(client?.birth_date ?? null);

  return (
    <RoleGuard roles="trainer">
      <div className="space-y-6 animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onPress={() => router.push('/clients')}
            aria-label="Volver a clientes"
          >
            <Icon icon="lucide:arrow-left" className="size-4" />
          </Button>
          <div className="min-w-0">
            {clientLoading ? (
              <Skeleton className="h-8 w-48 rounded-md" />
            ) : (
              <h1 className="text-2xl font-display font-bold tracking-tight truncate">
                {client?.profiles?.name}
              </h1>
            )}
          </div>
        </div>

        {/* Two-column layout */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left: Profile info */}
          <Card className="w-full border border-border/50 shadow-sm animate-fade-in-up delay-100 self-start">
            <Card.Header className="flex-col items-start gap-1 pb-2">
              <div className="flex items-center justify-between w-full">
                <Card.Title className="font-display">Perfil</Card.Title>
                <Button size="sm" variant="secondary" onPress={() => setEditModalOpen(true)}>
                  <Icon icon="lucide:pencil" className="size-3.5" />
                  Editar
                </Button>
              </div>
            </Card.Header>
            <Card.Content>
              {clientLoading ? (
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-4 w-32 rounded-md" />
                  <Skeleton className="h-4 w-48 rounded-md" />
                  <Skeleton className="h-4 w-24 rounded-md" />
                </div>
              ) : client ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <div className="size-12 rounded-full bg-accent/15 flex items-center justify-center text-accent text-lg font-semibold shrink-0">
                      {(client.profiles?.name ?? '?').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium">{client.profiles?.name ?? '—'}</p>
                      <p className="text-xs text-muted-foreground">{client.profiles?.email}</p>
                    </div>
                    <Chip
                      color={client.is_active ? 'success' : 'danger'}
                      variant="soft"
                      size="sm"
                      className="ml-auto shrink-0"
                    >
                      {client.is_active ? 'Activo' : 'Inactivo'}
                    </Chip>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1 border-t border-border">
                    <InfoItem icon="lucide:target" label="Objetivo" value={client.goal} />
                    <InfoItem icon="lucide:activity" label="Nivel" value={client.fitness_level} />
                    <InfoItem
                      icon="lucide:weight"
                      label="Peso"
                      value={client.weight ? `${client.weight} kg` : null}
                    />
                    <InfoItem
                      icon="lucide:ruler"
                      label="Altura"
                      value={client.height ? `${client.height} cm` : null}
                    />
                    <InfoItem
                      icon="lucide:cake"
                      label="Edad"
                      value={age ? `${age} años` : null}
                    />
                  </div>
                </div>
              ) : null}
            </Card.Content>
          </Card>

          {/* Right: Routines */}
          <div className="space-y-4 animate-fade-in-up delay-200">
            <Card className="w-full border border-border/50 shadow-sm">
              <Card.Header className="flex-col items-start gap-1 pb-2">
                <Card.Title className="font-display">Rutina actual</Card.Title>
              </Card.Header>
              <Card.Content>
                <ActiveRoutineSection
                  activeAssignment={activeAssignment}
                  pastCount={pastAssignments.length}
                  onAssign={() => setAssignDrawerOpen(true)}
                  onFinalize={handleFinalize}
                  isFinalizing={finalizeAssignment.isPending}
                  isLoading={assignmentsLoading}
                />
              </Card.Content>
            </Card>

            {pastAssignments.length > 0 && (
              <Card className="w-full border border-border/50 shadow-sm">
                <Card.Content className="pt-4">
                  <AssignmentHistory assignments={pastAssignments} />
                </Card.Content>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Edit client modal */}
      <ClientForm
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        client={client ?? undefined}
      />

      {/* Assign routine drawer */}
      <AssignRoutineDrawer
        isOpen={assignDrawerOpen}
        onClose={() => setAssignDrawerOpen(false)}
        onSelect={handleAssign}
        isPending={assignRoutine.isPending}
        clientName={client?.profiles?.name ?? 'cliente'}
      />
    </RoleGuard>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string | null;
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon icon={icon} className="size-3.5 text-muted-foreground shrink-0 mt-0.5" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm">{value || '—'}</p>
      </div>
    </div>
  );
}
