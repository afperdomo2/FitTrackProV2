'use client';

import { Button, Drawer, Skeleton } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useRouter } from 'next/navigation';
import { useRoutine } from '../hooks/use-routine-queries';
import { WEEK_DAYS } from '../constants';

interface RoutineDetailDrawerProps {
  routineId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function RoutineDetailDrawer({ routineId, isOpen, onClose }: RoutineDetailDrawerProps) {
  const router = useRouter();
  const { data: routine, isLoading } = useRoutine(routineId);

  return (
    <Drawer.Backdrop
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Drawer.Content placement="right">
        <Drawer.Dialog className="sm:max-w-lg">
          <Drawer.CloseTrigger />
          <Drawer.Header>
            <Drawer.Heading className="flex items-center gap-2">
              {isLoading ? <Skeleton className="h-6 w-48 rounded-md" /> : routine?.name}
            </Drawer.Heading>
          </Drawer.Header>

          <Drawer.Body>
            {isLoading ? (
              <div className="flex flex-col gap-5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex flex-col gap-2">
                    <Skeleton className="h-5 w-20 rounded-md" />
                    <Skeleton className="h-24 w-full rounded-xl" />
                  </div>
                ))}
              </div>
            ) : routine ? (
              <div className="flex flex-col gap-5">
                {routine.description && (
                  <p className="text-sm text-muted-foreground">{routine.description}</p>
                )}

                {WEEK_DAYS.map((wd) => {
                  const daySessions = (routine.routine_days ?? []).filter((d) =>
                    (d.week_days ?? []).includes(wd.value),
                  );
                  const hasActivity = daySessions.length > 0;

                  return (
                    <section key={wd.value} className="flex flex-col gap-2">
                      {/* Day header */}
                      <h3 className="flex items-center gap-2 text-sm font-semibold">
                        <span
                          className={`size-2 shrink-0 rounded-full ${
                            hasActivity ? 'bg-accent' : 'bg-muted-foreground/30'
                          }`}
                        />
                        {wd.label}
                        {!hasActivity && (
                          <span className="ml-auto text-xs text-muted-foreground font-normal">
                            Descanso
                          </span>
                        )}
                      </h3>

                      {hasActivity ? (
                        <div className="flex flex-col gap-2">
                          {daySessions.map((session) => {
                            const exercises = [...(session.routine_day_exercises ?? [])].sort(
                              (a, b) => a.exercise_order - b.exercise_order,
                            );

                            return (
                              <div
                                key={session.id}
                                className="rounded-xl border border-border bg-surface p-3"
                              >
                                <h4 className="flex items-center gap-1.5 text-sm font-medium mb-2">
                                  <Icon icon="lucide:dumbbell" className="size-3.5 text-accent" />
                                  {session.name}
                                </h4>

                                <ol className="flex flex-col gap-1.5">
                                  {exercises.map((ex) => (
                                    <li key={ex.id} className="text-sm leading-relaxed">
                                      <span className="text-muted-foreground tabular-nums mr-1">
                                        {ex.exercise_order}.
                                      </span>
                                      <span className="font-medium">{ex.exercises?.name}</span>
                                      <span className="text-muted-foreground">
                                        {' · '}
                                        {ex.sets} × {formatReps(ex.reps_min, ex.reps_max)}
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
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-dashed border-border bg-surface-secondary/40 p-3">
                          <p className="text-center text-xs text-muted-foreground/60">
                            Sin entrenamiento programado
                          </p>
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            ) : null}
          </Drawer.Body>

          <Drawer.Footer>
            <Button slot="close" variant="tertiary">Cerrar</Button>
            <Button
              variant="secondary"
              onPress={() => {
                onClose();
                router.push('/clients');
              }}
            >
              <Icon icon="lucide:user-plus" className="size-4" />
              Asignar a cliente
            </Button>
            <Button
              variant="primary"
              onPress={() => {
                onClose();
                router.push(`/routines/${routineId}`);
              }}
            >
              <Icon icon="lucide:pencil" className="size-4" />
              Editar rutina
            </Button>
          </Drawer.Footer>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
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
