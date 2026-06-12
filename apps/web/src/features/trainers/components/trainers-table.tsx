'use client';

import { AlertDialog, Button, Chip, ProgressBar } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useState } from 'react';
import { DataTable, type Column } from '@/components/data-table/data-table';
import { RefreshButton } from '@/components/data-table/refresh-button';
import { useTrainers, useDeleteTrainer } from '../hooks/use-trainer-queries';
import { TrainerForm } from './trainer-form';
import type { TrainerWithProfile } from '@fittrackpro/shared';

export function TrainersTable() {
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<TrainerWithProfile | undefined>(undefined);
  const [deletingTrainer, setDeletingTrainer] = useState<TrainerWithProfile | null>(null);
  const { data, isLoading } = useTrainers({ page });
  const deleteTrainer = useDeleteTrainer();

  const openCreate = () => {
    setEditingTrainer(undefined);
    setModalOpen(true);
  };

  const openEdit = (trainer: TrainerWithProfile) => {
    setEditingTrainer(trainer);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingTrainer(undefined);
  };

  const columns: Column<TrainerWithProfile>[] = [
    {
      key: 'name',
      label: 'Nombre',
      align: 'left',
      render: (t) => (
        <div className="flex flex-col">
          <span>{t.profiles?.name}</span>
          {t.speciality && <span className="text-xs text-muted">{t.speciality}</span>}
        </div>
      ),
    },
    { key: 'email', label: 'Email', align: 'left', render: (t) => t.profiles?.email },
    {
      key: 'clients',
      label: 'Clientes',
      align: 'center',
      render: (trainer: TrainerWithProfile) => {
        const ratio =
          trainer.max_clients_limit > 0
            ? trainer.current_clients_count / trainer.max_clients_limit
            : 0;
        const color = ratio >= 1 ? 'danger' : ratio >= 0.8 ? 'warning' : 'success';
        return (
          <div className="flex flex-col items-center gap-1">
            <ProgressBar
              aria-label="Capacidad de clientes"
              className="w-full max-w-28"
              maxValue={trainer.max_clients_limit}
              value={trainer.current_clients_count}
              size="sm"
              color={color}
            >
              <ProgressBar.Track>
                <ProgressBar.Fill />
              </ProgressBar.Track>
            </ProgressBar>
            <span className="text-xs text-muted">
              {trainer.current_clients_count}/{trainer.max_clients_limit}
            </span>
          </div>
        );
      },
    },
    {
      key: 'is_active',
      label: 'Estado',
      align: 'center',
      render: (trainer: TrainerWithProfile) => (
        <Chip color={trainer.is_active ? 'success' : 'danger'} variant="soft" size="sm">
          {trainer.is_active ? 'Activo' : 'Inactivo'}
        </Chip>
      ),
    },
    {
      key: 'actions',
      label: 'Acciones',
      align: 'center',
      render: (trainer: TrainerWithProfile) => (
        <div className="flex justify-center gap-2">
          <Button size="sm" variant="secondary" onPress={() => openEdit(trainer)}>
            <Icon icon="lucide:pencil" className="size-4" />
            Editar
          </Button>
          <Button
            size="sm"
            variant="danger"
            onPress={() => setDeletingTrainer(trainer)}
            isDisabled={deleteTrainer.isPending}
          >
            <Icon icon="lucide:trash-2" className="size-4" />
            Eliminar
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold tracking-tight">Entrenadores</h1>
        <div className="flex items-center gap-2">
          <RefreshButton queryKey={['trainers', { page, perPage: 10 }]} />
          <Button variant="primary" onPress={openCreate}>
            <Icon icon="lucide:plus" className="size-4" />
            Agregar entrenador
          </Button>
        </div>
      </div>
      <DataTable<TrainerWithProfile>
        columns={columns}
        data={data?.data ?? []}
        page={page}
        totalPages={data?.meta.total_pages ?? 1}
        onPageChange={setPage}
        isLoading={isLoading}
        emptyMessage="No se encontraron entrenadores"
        emptyIcon="lucide:user-check"
      />
      <TrainerForm isOpen={modalOpen} onClose={closeModal} trainer={editingTrainer} />

      <AlertDialog.Backdrop
        isOpen={deletingTrainer !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingTrainer(null);
        }}
      >
        <AlertDialog.Container placement="center" size="sm">
          <AlertDialog.Dialog className="sm:max-w-[400px]">
            <AlertDialog.CloseTrigger />
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>¿Eliminar entrenador?</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p>
                Esto eliminará permanentemente a <strong>{deletingTrainer?.profiles?.name}</strong>{' '}
                y todos sus datos. Esta acción no se puede deshacer.
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="tertiary">
                Cancelar
              </Button>
              <Button
                variant="danger"
                onPress={() => {
                  if (deletingTrainer) {
                    deleteTrainer.mutate(deletingTrainer.id);
                  }
                  setDeletingTrainer(null);
                }}
              >
                Eliminar
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </div>
  );
}
