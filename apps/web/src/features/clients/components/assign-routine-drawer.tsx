'use client';

import { Button, Card, Drawer, Skeleton } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useState } from 'react';
import { useRoutines } from '@/features/routines/hooks/use-routine-queries';

interface AssignRoutineDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (routineId: string) => Promise<void>;
  isPending?: boolean;
  clientName: string;
}

export function AssignRoutineDrawer({
  isOpen,
  onClose,
  onSelect,
  isPending,
  clientName,
}: AssignRoutineDrawerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data, isLoading } = useRoutines({ page: 1, search: '' });

  const routines = data?.data ?? [];

  const handleSelect = async (id: string) => {
    setSelectedId(id);
    await onSelect(id);
    setSelectedId(null);
    onClose();
  };

  return (
    <Drawer.Backdrop isOpen={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Drawer.Content placement="right">
        <Drawer.Dialog className="sm:max-w-md">
          <Drawer.CloseTrigger />
          <Drawer.Header>
            <Drawer.Heading>Asignar rutina a {clientName}</Drawer.Heading>
          </Drawer.Header>
          <Drawer.Body>
            {isLoading ? (
              <div className="flex flex-col gap-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : routines.length === 0 ? (
              <div className="py-10 text-center">
                <Icon icon="lucide:calendar-plus" className="size-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  No tienes plantillas de rutina. Crea una primero.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {routines.map((routine) => (
                  <Card key={routine.id} className="border border-border/50">
                    <Card.Content className="p-3 flex items-center justify-between">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-medium text-sm truncate">{routine.name}</h4>
                        {routine.description && (
                          <p className="text-xs text-muted-foreground truncate mt-0.5">
                            {routine.description}
                          </p>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="primary"
                        className="ml-3 shrink-0"
                        isPending={isPending && selectedId === routine.id}
                        onPress={() => handleSelect(routine.id)}
                      >
                        <Icon icon="lucide:check" className="size-3.5" />
                        Seleccionar
                      </Button>
                    </Card.Content>
                  </Card>
                ))}
              </div>
            )}
          </Drawer.Body>
          <Drawer.Footer>
            <Button slot="close" variant="tertiary">Cancelar</Button>
          </Drawer.Footer>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}
