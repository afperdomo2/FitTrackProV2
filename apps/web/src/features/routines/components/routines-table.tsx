'use client';

import { AlertDialog, Button } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { DataTable, type Column } from '@/components/data-table/data-table';
import { useRoutines, useDeleteRoutine } from '../hooks/use-routine-queries';
import { RoutineDetailDrawer } from './routine-detail-drawer';
import type { RoutineRow } from '@fittrackpro/shared';

interface RoutinesTableProps {
  search: string;
  page: number;
  onPageChange: (p: number) => void;
}

export function RoutinesTable({ search, page, onPageChange }: RoutinesTableProps) {
  const router = useRouter();
  const { data, isLoading } = useRoutines({ page, search });
  const deleteRoutine = useDeleteRoutine();
  const [deletingRoutine, setDeletingRoutine] = useState<RoutineRow | null>(null);
  const [selectedRoutineId, setSelectedRoutineId] = useState<string | null>(null);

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

  const columns: Column<RoutineRow>[] = [
    {
      key: 'name',
      label: 'Nombre',
      align: 'left',
      render: (r) => (
        <button
          className="group text-left font-medium cursor-pointer"
          onClick={() => setSelectedRoutineId(r.id)}
        >
          <span className="text-accent group-hover:underline transition-all">{r.name}</span>
          {r.description && (
            <span className="block text-xs text-muted-foreground font-normal truncate max-w-56">
              {r.description}
            </span>
          )}
        </button>
      ),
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
        <div className="flex justify-center gap-2" onClick={(e) => e.stopPropagation()}>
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
      <DataTable<RoutineRow>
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

      <RoutineDetailDrawer
        routineId={selectedRoutineId}
        isOpen={selectedRoutineId !== null}
        onClose={() => setSelectedRoutineId(null)}
      />
    </>
  );
}
