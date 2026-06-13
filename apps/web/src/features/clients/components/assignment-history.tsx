'use client';

import { Card } from '@heroui/react';
import { Icon } from '@iconify/react';
import type { ClientAssignmentWithRoutine } from '@fittrackpro/shared';

interface AssignmentHistoryProps {
  assignments: ClientAssignmentWithRoutine[];
}

export function AssignmentHistory({ assignments }: AssignmentHistoryProps) {
  if (assignments.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <h4 className="text-sm font-semibold text-muted-foreground">Historial</h4>
      <div className="flex flex-col gap-1.5">
        {assignments.map((a) => {
          const routine = a.routines;
          const totalDays = (routine?.routine_days ?? []).length;
          const totalExercises = (routine?.routine_days ?? []).reduce(
            (sum, d) => sum + (d.routine_day_exercises ?? []).length,
            0,
          );

          return (
            <Card key={a.id} className="border border-border/50 bg-surface-secondary/40">
              <Card.Content className="p-3 flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <h5 className="text-sm font-medium truncate">{routine?.name}</h5>
                  <p className="text-xs text-muted-foreground">
                    {new Date(a.start_date).toLocaleDateString('es-CO', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                    {a.end_date && (
                      <>
                        {' – '}
                        {new Date(a.end_date).toLocaleDateString('es-CO', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </>
                    )}
                    {' · '}
                    {totalDays} día{totalDays !== 1 ? 's' : ''} · {totalExercises} ejercicio
                    {totalExercises !== 1 ? 's' : ''}
                  </p>
                </div>
                <Icon
                  icon="lucide:history"
                  className="size-4 text-muted-foreground shrink-0 ml-2"
                />
              </Card.Content>
            </Card>
            );
          })}
        </div>
      </div>
    );
}
