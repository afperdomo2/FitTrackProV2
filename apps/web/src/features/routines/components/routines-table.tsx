'use client';

import { AlertDialog, Button, Chip } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { DataTable, type Column } from '@/components/data-table/data-table';
import { useRoutines, useDeleteRoutine, ROUTINES_KEY } from '../hooks/use-routine-queries';
import { WEEK_DAYS, PER_PAGE } from '../constants';
import type { RoutineWithDays } from '@fittrackpro/shared';

function getWeekDayCoverage(routine: RoutineWithDays): number[] {
  const set = new Set<number>();
  for (const day of routine.routine_days ?? []) {
    for (const wd of day.week_days ?? []) set.add(wd);
  }
  return [...set].sort((a, b) => a - b);
}

function getTotalExercises(routine: RoutineWithDays): number {
  return (routine.routine_days ?? []).reduce(
    (acc, d) => acc + (d.routine_day_exercises ?? []).length,
    0,
  );
}

interface RoutinesTableProps {
  search: string;
  page: number;
  onPageChange: (p: number) => void;
}

export function RoutinesTable({ search, page, onPageChange }: RoutinesTableProps) {
  const router = useRouter();
  const { data, isLoading } = useRoutines({ page, search });
  const deleteRoutine = useDeleteRoutine();
  const [deletingRoutine, setDeletingRoutine] = useState<RoutineWithDays | null>(null);

  const handleDelete = async () => {
    if (!deletingRoutine) return;
    try {
      await deleteRoutine.mutateAsync(deletingRoutine.id);
      toast.success('Rutina eliminada');
    } catch {
      toast.error('Error al eliminar la rutina');
    } finally {
      setDeletingRoutine(null);
    }
  };

  const columns: Column<RoutineWithDays>[] = [
    {
      key: 'name',
      label: 'Nombre',
      align: 'left',
      render: (r) => (
        <button
          className="text-left hover:text-accent transition-colors font-medium"
          onClick={() => router.push(`/routines/${r.id}`)}
        >
          {r.name}
          {r.description && (
            <span className="block text-xs text-muted-foreground font-normal truncate max-w-56">
              {r.description}
            </span>
          )}
        </button>
      ),
    },
    {
      key: 'coverage',
      label: 'Cobertura semanal',
      align: 'center',
      render: (r) => {
        const covered = getWeekDayCoverage(r);
        const coveredSet = new Set(covered);
        return (
          <div className="flex justify-center gap-1">
            {WEEK_DAYS.map((wd) =>
              coveredSet.has(wd.value) ? (
                <Chip key={wd.value} size="sm" variant="soft" color="accent">
                  {wd.short}
                </Chip>
              ) : (
                <Chip
                  key={wd.value}
                  size="sm"
                  variant="soft"
                  color="default"
                  className="opacity-30"
                >
                  {wd.short}
                </Chip>
              ),
            )}
          </div>
        );
      },
    },
    {
      key: 'exercises',
      label: 'Ejercicios',
      align: 'center',
      render: (r) => <span className="tabular-nums">{getTotalExercises(r)}</span>,
    },
    {
      key: 'created_at',
      label: 'Creada',
      align: 'center',
      render: (r) =>
        new Date(r.created_at).toLocaleDateString('es-CO', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
    },
    {
      key: 'actions',
      label: 'Acciones',
      align: 'center',
      render: (r) => (
        <div className="flex justify-center gap-2">
          <Button size="sm" variant="secondary" onPress={() => router.push(`/routines/${r.id}`)}>
            <Icon icon="lucide:pencil" className="size-4" />
            Editar
          </Button>
          <Button
            size="sm"
            variant="danger"
            onPress={() => setDeletingRoutine(r)}
            isDisabled={deleteRoutine.isPending}
          >
            <Icon icon="lucide:trash-2" className="size-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable<RoutineWithDays>
        columns={columns}
        data={data?.data ?? []}
        page={page}
        totalPages={data?.meta.total_pages ?? 1}
        onPageChange={onPageChange}
        isLoading={isLoading}
        emptyMessage="No se encontraron rutinas"
        emptyIcon="lucide:dumbbell"
      />

      <AlertDialog.Backdrop
        isOpen={deletingRoutine !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingRoutine(null);
        }}
      >
        <AlertDialog.Container placement="center" size="sm">
          <AlertDialog.Dialog className="sm:max-w-[400px]">
            <AlertDialog.CloseTrigger />
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>¿Eliminar rutina?</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p>
                Esto eliminará permanentemente <strong>&quot;{deletingRoutine?.name}&quot;</strong>{' '}
                con todos sus días y ejercicios. Esta acción no se puede deshacer.
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="tertiary">
                Cancelar
              </Button>
              <Button variant="danger" onPress={handleDelete} isPending={deleteRoutine.isPending}>
                <Icon icon="lucide:trash-2" className="size-4" />
                Eliminar
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </>
  );
}

export { ROUTINES_KEY, PER_PAGE };
