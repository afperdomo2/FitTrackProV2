'use client';

import { Button, Card, Skeleton } from '@heroui/react';
import { Icon } from '@iconify/react';
import { WEEK_DAYS } from '@/features/routines/constants';
import type { ClientAssignmentWithRoutine } from '@fittrackpro/shared';

interface ActiveRoutineSectionProps {
  activeAssignment: ClientAssignmentWithRoutine | null;
  pastCount: number;
  onAssign: () => void;
  onFinalize: (assignmentId: string) => void;
  isFinalizing: boolean;
  isLoading: boolean;
}

export function ActiveRoutineSection({
  activeAssignment,
  pastCount,
  onAssign,
  onFinalize,
  isFinalizing,
  isLoading,
}: ActiveRoutineSectionProps) {
  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    );
  }

  if (!activeAssignment) {
    return (
      <div className="rounded-xl border border-dashed border-border py-8 text-center">
        <Icon icon="lucide:calendar-plus" className="size-8 text-muted-foreground mx-auto mb-2" />
        <p className="text-sm font-medium">Sin rutina activa</p>
        <p className="text-xs text-muted-foreground mt-1 mb-4">
          {pastCount > 0
            ? `${pastCount} rutina(s) anterior(es) en el historial`
            : 'Asigna una rutina para que el cliente empiece a entrenar'}
        </p>
        <Button variant="primary" size="sm" onPress={onAssign}>
          <Icon icon="lucide:plus" className="size-4" />
          Asignar rutina
        </Button>
      </div>
    );
  }

  const routine = activeAssignment.routines;
  const days = routine?.routine_days ?? [];

  return (
    <div className="flex flex-col gap-4">
      {/* Active routine header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">{routine?.name}</h3>
          <p className="text-xs text-muted-foreground">
            Asignada el{' '}
            {new Date(activeAssignment.start_date).toLocaleDateString('es-CO', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="secondary" size="sm" onPress={onAssign}>
            <Icon icon="lucide:arrow-left-right" className="size-3.5" />
            Cambiar
          </Button>
          <Button
            variant="danger"
            size="sm"
            onPress={() => onFinalize(activeAssignment.id)}
            isPending={isFinalizing}
          >
            <Icon icon="lucide:check-check" className="size-3.5" />
            Finalizar
          </Button>
        </div>
      </div>

      {/* Weekly calendar view */}
      <div className="flex flex-col gap-4">
        {WEEK_DAYS.map((wd) => {
          const daySessions = days.filter((d) => (d.week_days ?? []).includes(wd.value));
          const hasActivity = daySessions.length > 0;

          return (
            <div key={wd.value} className="flex flex-col gap-1.5">
              <h4 className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground">
                <span
                  className={`size-2 shrink-0 rounded-full ${
                    hasActivity ? 'bg-accent' : 'bg-muted-foreground/30'
                  }`}
                />
                {wd.label}
              </h4>

              {hasActivity ? (
                <div className="flex flex-col gap-1.5">
                  {daySessions.map((session) => {
                    const exercises = [...(session.routine_day_exercises ?? [])].sort(
                      (a, b) => a.exercise_order - b.exercise_order,
                    );

                    return (
                      <Card key={session.id} className="border border-border/50">
                        <Card.Content className="p-3">
                          <h5 className="flex items-center gap-1.5 text-sm font-medium mb-2">
                            <Icon icon="lucide:dumbbell" className="size-3.5 text-accent" />
                            {session.name}
                          </h5>

                          <ol className="flex flex-col gap-1">
                            {exercises.map((ex) => (
                              <li key={ex.id} className="text-sm leading-relaxed">
                                <span className="text-muted-foreground tabular-nums mr-1">
                                  {ex.exercise_order}.
                                </span>
                                <span className="font-medium">{ex.exercises?.name}</span>
                                <span className="text-muted-foreground">
                                  {' · '}
                                  {ex.sets} x {formatReps(ex.reps_min, ex.reps_max)}
                                  {ex.weight != null && (
                                    <>
                                      {' · '}
                                      {formatWeight(ex.weight)} kg
                                    </>
                                  )}
                                  {ex.rest_seconds != null && (
                                    <>
                                      {' · '}
                                      {ex.rest_seconds}s
                                    </>
                                  )}
                                </span>
                              </li>
                            ))}
                          </ol>

                          {session.notes && (
                            <p className="mt-2 text-xs italic text-muted-foreground border-t border-border pt-2">
                              {session.notes}
                            </p>
                          )}
                        </Card.Content>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground/50 py-1 pl-4">Descanso</p>
              )}
            </div>
          );
        })}
      </div>

      {activeAssignment.trainer_notes && (
        <Card className="border border-border/50 bg-surface-secondary/50">
          <Card.Content className="p-3">
            <p className="text-xs text-muted-foreground">{activeAssignment.trainer_notes}</p>
          </Card.Content>
        </Card>
      )}
    </div>
  );
}

function formatReps(repsMin: number | null, repsMax: number | null): string {
  if (repsMin == null && repsMax == null) return 'Al fallo';
  if (repsMin === repsMax) return String(repsMin);
  return `${repsMin ?? '?'}–${repsMax ?? '?'}`;
}

function formatWeight(w: number | null): string {
  if (w == null) return '';
  return w % 1 === 0 ? String(Math.round(w)) : String(w);
}
