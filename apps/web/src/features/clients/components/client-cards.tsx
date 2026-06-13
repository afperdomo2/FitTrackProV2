'use client';

import { AlertDialog, Button, Card, Chip, Skeleton } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshButton } from '@/components/data-table/refresh-button';
import { EmptyState } from '@/components/layout/empty-state';
import { useClients, useDeleteClient } from '../hooks/use-client-queries';
import { ClientForm } from './client-form';
import type { ClientWithProfile } from '@fittrackpro/shared';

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

function ClientCardSkeleton() {
  return (
    <Card className="border border-border/50 shadow-sm">
      <Card.Content className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <Skeleton className="h-5 w-32 rounded-md" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="h-4 w-48 rounded-md" />
        <div className="space-y-2 pt-1">
          <Skeleton className="h-3 w-36 rounded-md" />
          <Skeleton className="h-3 w-28 rounded-md" />
          <Skeleton className="h-3 w-40 rounded-md" />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Skeleton className="h-8 w-20 rounded-lg" />
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      </Card.Content>
    </Card>
  );
}

interface ClientCardsProps {
  pageSize?: number;
}

export function ClientCards({ pageSize = 6 }: ClientCardsProps) {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientWithProfile | undefined>(undefined);
  const [deletingClient, setDeletingClient] = useState<ClientWithProfile | null>(null);
  const { data, isLoading, isFetching } = useClients({ page, perPage: pageSize });
  const deleteClient = useDeleteClient();

  const openCreate = () => {
    setEditingClient(undefined);
    setModalOpen(true);
  };

  const openEdit = (client: ClientWithProfile) => {
    setEditingClient(client);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingClient(undefined);
  };

  const clients = data?.data ?? [];
  const total = data?.meta.total ?? 0;
  const totalPages = data?.meta.total_pages ?? 0;
  const hasMore = page < totalPages;
  const showingUpTo = Math.min(page * pageSize, total);

  const handleLoadMore = () => {
    if (hasMore && !isFetching) {
      setPage((p) => p + 1);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Clientes</h1>
          <p className="text-sm text-muted mt-1">Gestioná los clientes asignados a tu cuenta</p>
        </div>
        <div className="flex items-center gap-2">
          <RefreshButton queryKey={['clients', { page, perPage: pageSize }]} />
          <Button variant="primary" onPress={openCreate}>
            <Icon icon="lucide:plus" className="size-4" />
            Agregar cliente
          </Button>
        </div>
      </div>

      {isLoading && clients.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ClientCardSkeleton key={i} />
          ))}
        </div>
      ) : clients.length === 0 ? (
        <EmptyState icon="lucide:users" title="No se encontraron clientes" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
            {clients.map((client) => {
              const age = calculateAge(client.birth_date);
              return (
                <Card key={client.id} className="border border-border/50 shadow-sm">
                  <Card.Content className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="min-w-0 flex-1">
                        <button
                          className="text-left font-semibold text-base truncate text-accent hover:underline transition-all cursor-pointer w-full"
                          onClick={() => router.push(`/clients/${client.id}`)}
                        >
                          {client.profiles?.name ?? '--'}
                        </button>
                        <p className="text-sm text-muted truncate">{client.profiles?.email}</p>
                      </div>
                      <Chip
                        color={client.is_active ? 'success' : 'danger'}
                        variant="soft"
                        size="sm"
                        className="shrink-0 ml-2"
                      >
                        {client.is_active ? 'Activo' : 'Inactivo'}
                      </Chip>
                    </div>

                    <div className="space-y-1.5 text-sm">
                      <div className="flex items-center gap-2">
                        <Icon icon="lucide:target" className="size-3.5 text-muted shrink-0" />
                        <span className="text-muted w-[5.5rem] shrink-0">Objetivo:</span>
                        <span className="text-foreground">{client.goal || '—'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon icon="lucide:activity" className="size-3.5 text-muted shrink-0" />
                        <span className="text-muted w-[5.5rem] shrink-0">Nivel:</span>
                        <span className="text-foreground">{client.fitness_level || '—'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon icon="lucide:weight" className="size-3.5 text-muted shrink-0" />
                        <span className="text-muted w-[5.5rem] shrink-0">Peso:</span>
                        <span className="text-foreground">
                          {client.weight ? `${client.weight} kg` : '—'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon icon="lucide:ruler" className="size-3.5 text-muted shrink-0" />
                        <span className="text-muted w-[5.5rem] shrink-0">Altura:</span>
                        <span className="text-foreground">
                          {client.height ? `${client.height} cm` : '—'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Icon icon="lucide:cake" className="size-3.5 text-muted shrink-0" />
                        <span className="text-muted w-[5.5rem] shrink-0">Edad:</span>
                        <span className="text-foreground">
                          {age !== null ? `${age} años` : '—'}
                        </span>
                      </div>
                    </div>

                  </Card.Content>

                  <Card.Footer className="flex items-center justify-between pt-0 pb-1 px-0">
                    <button
                      onClick={() => router.push(`/clients/${client.id}`)}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-accent transition-colors font-medium cursor-pointer"
                    >
                      Ver detalles
                      <Icon
                        icon="lucide:arrow-right"
                        className="size-3.5 group-hover:translate-x-0.5 transition-transform"
                      />
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(client)}
                        className="flex items-center justify-center size-8 rounded-full text-muted-foreground hover:text-accent hover:bg-accent/5 transition-colors cursor-pointer"
                        title="Editar"
                      >
                        <Icon icon="lucide:pencil" className="size-4" />
                      </button>
                      <button
                        onClick={() => setDeletingClient(client)}
                        className="flex items-center justify-center size-8 rounded-full text-muted-foreground hover:text-danger hover:bg-danger/5 transition-colors cursor-pointer"
                        title="Eliminar"
                      >
                        <Icon icon="lucide:trash-2" className="size-4" />
                      </button>
                    </div>
                  </Card.Footer>
                </Card>
              );
            })}
          </div>

          <div className="flex flex-col items-center gap-3 pt-2">
            <p className="text-sm text-muted">
              Mostrando {showingUpTo} de {total} {total === 1 ? 'cliente' : 'clientes'}
            </p>
            {hasMore && (
              <Button
                variant="secondary"
                onPress={handleLoadMore}
                isPending={isFetching}
                className="min-w-40"
              >
                <Icon icon="lucide:chevron-down" className="size-4" />
                Ver más
              </Button>
            )}
          </div>
        </>
      )}

      <ClientForm isOpen={modalOpen} onClose={closeModal} client={editingClient} />

      <AlertDialog.Backdrop
        isOpen={deletingClient !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingClient(null);
        }}
      >
        <AlertDialog.Container placement="center" size="sm">
          <AlertDialog.Dialog className="sm:max-w-[400px]">
            <AlertDialog.CloseTrigger />
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>¿Eliminar cliente?</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p>
                Esto eliminará permanentemente a <strong>{deletingClient?.profiles?.name}</strong> y
                todos sus datos. Esta acción no se puede deshacer.
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="tertiary">
                Cancelar
              </Button>
              <Button
                variant="danger"
                onPress={() => {
                  if (deletingClient) deleteClient.mutate(deletingClient.id);
                  setDeletingClient(null);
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
