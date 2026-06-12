'use client';

import { AlertDialog, Button, Chip } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { WEEK_DAY_SHORT } from '../constants';
import { RoutineDayFormModal } from './routine-day-form-modal';
import { ExerciseConfigModal } from './exercise-config-modal';
import {
  useUpdateRoutineDay,
  useDeleteRoutineDay,
  useCreateRoutineDayExercise,
  useUpdateRoutineDayExercise,
  useDeleteRoutineDayExercise,
} from '../hooks/use-routine-queries';
import type { RoutineDayWithExercises, RoutineDayExerciseWithExercise } from '@fittrackpro/shared';
import type { RoutineDayFormData, RoutineExerciseFormData } from '../validators';

interface RoutineDayItemProps {
  day: RoutineDayWithExercises;
  routineId: string;
}

export function RoutineDayItem({ day, routineId }: RoutineDayItemProps) {
  const [expanded, setExpanded] = useState(false);
  const [editDayOpen, setEditDayOpen] = useState(false);
  const [deleteDayOpen, setDeleteDayOpen] = useState(false);
  const [addExerciseOpen, setAddExerciseOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState<RoutineDayExerciseWithExercise | null>(
    null,
  );
  const [deletingExercise, setDeletingExercise] = useState<RoutineDayExerciseWithExercise | null>(
    null,
  );

  const updateDay = useUpdateRoutineDay(routineId);
  const deleteDay = useDeleteRoutineDay(routineId);
  const createExercise = useCreateRoutineDayExercise(routineId);
  const updateExercise = useUpdateRoutineDayExercise(routineId);
  const deleteExercise = useDeleteRoutineDayExercise(routineId);

  const exercises = [...(day.routine_day_exercises ?? [])].sort(
    (a, b) => a.exercise_order - b.exercise_order,
  );

  const handleUpdateDay = async (data: RoutineDayFormData) => {
    try {
      await updateDay.mutateAsync({
        id: day.id,
        name: data.name,
        week_days: data.week_days,
        notes: data.notes ?? null,
      });
      toast.success('Día actualizado');
    } catch {
      toast.error('Error al actualizar el día');
      throw new Error('update failed');
    }
  };

  const handleDeleteDay = async () => {
    try {
      await deleteDay.mutateAsync(day.id);
      toast.success('Día eliminado');
    } catch {
      toast.error('Error al eliminar el día');
    } finally {
      setDeleteDayOpen(false);
    }
  };

  const handleAddExercise = async (data: RoutineExerciseFormData) => {
    try {
      await createExercise.mutateAsync({
        routine_day_id: day.id,
        exercise_id: data.exercise_id,
        exercise_order: exercises.length + 1,
        sets: data.sets,
        reps_min: data.reps_min ?? null,
        reps_max: data.reps_max ?? null,
        weight: data.weight ?? null,
        rest_seconds: data.rest_seconds ?? null,
        notes: data.notes ?? null,
      });
      toast.success('Ejercicio agregado');
    } catch {
      toast.error('Error al agregar el ejercicio');
      throw new Error('create failed');
    }
  };

  const handleUpdateExercise = async (data: RoutineExerciseFormData) => {
    if (!editingExercise) return;
    try {
      await updateExercise.mutateAsync({
        id: editingExercise.id,
        sets: data.sets,
        reps_min: data.reps_min ?? null,
        reps_max: data.reps_max ?? null,
        weight: data.weight ?? null,
        rest_seconds: data.rest_seconds ?? null,
        notes: data.notes ?? null,
      });
      toast.success('Ejercicio actualizado');
    } catch {
      toast.error('Error al actualizar el ejercicio');
      throw new Error('update failed');
    }
  };

  const handleDeleteExercise = async () => {
    if (!deletingExercise) return;
    try {
      await deleteExercise.mutateAsync(deletingExercise.id);
      toast.success('Ejercicio eliminado');
    } catch {
      toast.error('Error al eliminar el ejercicio');
    } finally {
      setDeletingExercise(null);
    }
  };

  const formatReps = (ex: RoutineDayExerciseWithExercise) => {
    if (ex.reps_min == null && ex.reps_max == null) return 'Al fallo';
    if (ex.reps_min === ex.reps_max) return `${ex.reps_min}`;
    return `${ex.reps_min ?? '?'}-${ex.reps_max ?? '?'}`;
  };

  return (
    <div className="rounded-xl border border-border bg-surface">
      {/* Day header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          onClick={() => setExpanded((v) => !v)}
          className="flex flex-1 items-center gap-3 text-left min-w-0"
        >
          <Icon
            icon={expanded ? 'lucide:chevron-down' : 'lucide:chevron-right'}
            className="size-4 text-muted-foreground shrink-0 transition-transform"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-medium text-sm">{day.name}</span>
            <span className="text-xs text-muted-foreground">
              {exercises.length} ejercicio{exercises.length !== 1 ? 's' : ''}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(day.week_days ?? []).map((wd) => (
            <Chip key={wd} size="sm" variant="soft" color="accent">
              {WEEK_DAY_SHORT[wd]}
            </Chip>
          ))}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Button
            size="sm"
            variant="ghost"
            onPress={() => setEditDayOpen(true)}
            aria-label="Editar día"
          >
            <Icon icon="lucide:pencil" className="size-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onPress={() => setDeleteDayOpen(true)}
            aria-label="Eliminar día"
          >
            <Icon icon="lucide:trash-2" className="size-3.5 text-danger" />
          </Button>
        </div>
      </div>

      {/* Exercises */}
      {expanded && (
        <div className="border-t border-border px-4 pb-4 pt-3 flex flex-col gap-2">
          {exercises.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-6">
              <Icon icon="lucide:weight" className="size-8 text-muted" />
              <p className="text-muted text-sm">Sin ejercicios. Agrega el primero.</p>
            </div>
          )}

          {exercises.map((ex, idx) => (
            <div
              key={ex.id}
              className="flex items-center gap-3 rounded-lg bg-surface-secondary px-3 py-2"
            >
              <span className="text-xs text-muted-foreground w-5 text-right shrink-0">
                {idx + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{ex.exercises?.name}</p>
                <p className="text-xs text-muted-foreground">
                  {ex.sets} series · {formatReps(ex)} reps
                  {ex.weight ? ` · ${ex.weight} kg` : ''}
                  {ex.rest_seconds ? ` · ${ex.rest_seconds}s descanso` : ''}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button
                  size="sm"
                  variant="ghost"
                  onPress={() => setEditingExercise(ex)}
                  aria-label="Editar ejercicio"
                >
                  <Icon icon="lucide:pencil" className="size-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onPress={() => setDeletingExercise(ex)}
                  aria-label="Eliminar ejercicio"
                >
                  <Icon icon="lucide:trash-2" className="size-3.5 text-danger" />
                </Button>
              </div>
            </div>
          ))}

          <Button
            variant="secondary"
            size="sm"
            className="self-start mt-1"
            onPress={() => setAddExerciseOpen(true)}
          >
            <Icon icon="lucide:plus" className="size-4" />
            Agregar ejercicio
          </Button>
        </div>
      )}

      {/* Modals */}
      <RoutineDayFormModal
        isOpen={editDayOpen}
        onClose={() => setEditDayOpen(false)}
        onSubmit={handleUpdateDay}
        day={day}
      />

      <ExerciseConfigModal
        isOpen={addExerciseOpen}
        onClose={() => setAddExerciseOpen(false)}
        onSubmit={handleAddExercise}
      />

      <ExerciseConfigModal
        isOpen={!!editingExercise}
        onClose={() => setEditingExercise(null)}
        onSubmit={handleUpdateExercise}
        existing={editingExercise ?? undefined}
      />

      {/* Delete day */}
      <AlertDialog.Backdrop
        isOpen={deleteDayOpen}
        onOpenChange={(open) => {
          if (!open) setDeleteDayOpen(false);
        }}
      >
        <AlertDialog.Container placement="center" size="sm">
          <AlertDialog.Dialog>
            <AlertDialog.CloseTrigger />
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>¿Eliminar día?</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p>
                Se eliminarán <strong>{day.name}</strong> y sus {exercises.length} ejercicios.
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="tertiary">
                Cancelar
              </Button>
              <Button variant="danger" onPress={handleDeleteDay} isPending={deleteDay.isPending}>
                <Icon icon="lucide:trash-2" className="size-4" />
                Eliminar
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>

      {/* Delete exercise */}
      <AlertDialog.Backdrop
        isOpen={!!deletingExercise}
        onOpenChange={(open) => {
          if (!open) setDeletingExercise(null);
        }}
      >
        <AlertDialog.Container placement="center" size="sm">
          <AlertDialog.Dialog>
            <AlertDialog.CloseTrigger />
            <AlertDialog.Header>
              <AlertDialog.Icon status="danger" />
              <AlertDialog.Heading>¿Eliminar ejercicio?</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p>
                Se eliminará <strong>{deletingExercise?.exercises?.name}</strong> de este día.
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="tertiary">
                Cancelar
              </Button>
              <Button
                variant="danger"
                onPress={handleDeleteExercise}
                isPending={deleteExercise.isPending}
              >
                <Icon icon="lucide:trash-2" className="size-4" />
                Eliminar
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </div>
  );
}
