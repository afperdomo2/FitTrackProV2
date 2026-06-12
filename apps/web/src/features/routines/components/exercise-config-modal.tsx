'use client';

import {
  Autocomplete,
  Button,
  EmptyState,
  Input,
  Label,
  ListBox,
  Modal,
  SearchField,
  TextArea,
  TextField,
  useFilter,
} from '@heroui/react';
import type { Key } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useExercises } from '@/features/exercises/hooks/use-exercise-queries';
import { routineExerciseSchema, type RoutineExerciseFormData } from '../validators';
import type { RoutineDayExerciseWithExercise } from '@fittrackpro/shared';

interface ExerciseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: RoutineExerciseFormData) => Promise<void>;
  existing?: RoutineDayExerciseWithExercise;
}

function numOrNull(v: string): number | null {
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
}

export function ExerciseConfigModal({
  isOpen,
  onClose,
  onSubmit,
  existing,
}: ExerciseConfigModalProps) {
  const isEdit = !!existing;
  const { contains } = useFilter({ sensitivity: 'base' });
  const { data: exercisesData } = useExercises({ perPage: 200 });
  const exercises = exercisesData?.data ?? [];

  const form = useForm<RoutineExerciseFormData>({
    resolver: zodResolver(routineExerciseSchema),
    mode: 'onChange',
    defaultValues: {
      exercise_id: '',
      sets: 3,
      reps_min: null,
      reps_max: null,
      weight: null,
      rest_seconds: null,
      notes: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset(
        existing
          ? {
              exercise_id: existing.exercise_id,
              sets: existing.sets,
              reps_min: existing.reps_min ?? null,
              reps_max: existing.reps_max ?? null,
              weight: existing.weight ? Number(existing.weight) : null,
              rest_seconds: existing.rest_seconds ?? null,
              notes: existing.notes ?? '',
            }
          : {
              exercise_id: '',
              sets: 3,
              reps_min: null,
              reps_max: null,
              weight: null,
              rest_seconds: null,
              notes: '',
            },
      );
    }
  }, [isOpen, existing, form]);

  // Derive all form values via useWatch (React Compiler compatible — no form.watch() calls)
  const exerciseIdValue = useWatch({ control: form.control, name: 'exercise_id' });
  const setsValue = useWatch({ control: form.control, name: 'sets' });
  const repsMinValue = useWatch({ control: form.control, name: 'reps_min' });
  const repsMaxValue = useWatch({ control: form.control, name: 'reps_max' });
  const weightValue = useWatch({ control: form.control, name: 'weight' });
  const restSecondsValue = useWatch({ control: form.control, name: 'rest_seconds' });
  const notesValue = useWatch({ control: form.control, name: 'notes' });

  // selectedKey derived from form state — no separate useState needed
  const selectedKey: Key | null = exerciseIdValue || null;

  const handleExerciseChange = (key: Key | null) => {
    form.setValue('exercise_id', String(key ?? ''), { shouldValidate: true });
  };

  const handleSubmit = async (data: RoutineExerciseFormData) => {
    await onSubmit(data);
    onClose();
  };

  const numField = (
    field: keyof RoutineExerciseFormData,
    label: string,
    placeholder: string,
    value: number | null | undefined,
    opts?: { step?: string; min?: string },
  ) => (
    <TextField className="w-full" variant="secondary">
      <Label>{label}</Label>
      <Input
        type="number"
        placeholder={placeholder}
        min={opts?.min ?? '0'}
        step={opts?.step ?? '1'}
        value={value != null ? String(value) : ''}
        onChange={(e) =>
          form.setValue(field, numOrNull(e.target.value) as never, { shouldValidate: true })
        }
      />
    </TextField>
  );

  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={(open) => !open && onClose()}>
        <Modal.Container placement="center" size="md">
          <Modal.Dialog className="animate-scale-in">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading className="font-display">
                {isEdit ? 'Editar ejercicio' : 'Agregar ejercicio'}
              </Modal.Heading>
            </Modal.Header>

            <form onSubmit={form.handleSubmit(handleSubmit)}>
              <Modal.Body className="flex flex-col gap-4">
                {/* Exercise autocomplete */}
                <div className="flex flex-col gap-1">
                  <Autocomplete
                    fullWidth
                    isDisabled={isEdit}
                    placeholder="Buscar ejercicio…"
                    selectionMode="single"
                    value={selectedKey}
                    variant="secondary"
                    onChange={handleExerciseChange}
                  >
                    <Label>
                      Ejercicio <span className="text-danger ml-0.5">*</span>
                    </Label>
                    <Autocomplete.Trigger>
                      <Autocomplete.Value />
                      <Autocomplete.ClearButton />
                      <Autocomplete.Indicator />
                    </Autocomplete.Trigger>
                    <Autocomplete.Popover>
                      <Autocomplete.Filter filter={contains}>
                        <SearchField autoFocus name="ex-search" variant="secondary">
                          <SearchField.Group>
                            <SearchField.SearchIcon />
                            <SearchField.Input placeholder="Buscar por nombre…" />
                            <SearchField.ClearButton />
                          </SearchField.Group>
                        </SearchField>
                        <ListBox
                          renderEmptyState={() => (
                            <EmptyState>No se encontraron ejercicios</EmptyState>
                          )}
                        >
                          {exercises.map((ex) => (
                            <ListBox.Item key={ex.id} id={ex.id} textValue={ex.name}>
                              <div className="flex flex-col">
                                <span>{ex.name}</span>
                                <span className="text-xs text-muted-foreground">
                                  {ex.muscle_group}
                                </span>
                              </div>
                              <ListBox.ItemIndicator />
                            </ListBox.Item>
                          ))}
                        </ListBox>
                      </Autocomplete.Filter>
                    </Autocomplete.Popover>
                  </Autocomplete>
                  {form.formState.errors.exercise_id && (
                    <p className="text-xs text-danger">
                      {form.formState.errors.exercise_id.message}
                    </p>
                  )}
                </div>

                {/* Sets */}
                <TextField
                  className="w-full"
                  variant="secondary"
                  isInvalid={!!form.formState.errors.sets}
                >
                  <Label>
                    Series <span className="text-danger ml-0.5">*</span>
                  </Label>
                  <Input
                    type="number"
                    placeholder="3"
                    min="1"
                    value={String(setsValue ?? '')}
                    onChange={(e) =>
                      form.setValue('sets', parseInt(e.target.value) || 1, {
                        shouldValidate: true,
                      })
                    }
                  />
                </TextField>
                {form.formState.errors.sets && (
                  <p className="text-xs text-danger -mt-3">{form.formState.errors.sets.message}</p>
                )}

                {/* Reps range */}
                <div className="grid grid-cols-2 gap-4">
                  {numField('reps_min', 'Reps mínimas', '8', repsMinValue)}
                  {numField('reps_max', 'Reps máximas', '12', repsMaxValue)}
                </div>
                {form.formState.errors.reps_max && (
                  <p className="text-xs text-danger -mt-3">
                    {form.formState.errors.reps_max.message}
                  </p>
                )}

                {/* Weight + Rest */}
                <div className="grid grid-cols-2 gap-4">
                  {numField('weight', 'Peso (kg)', '60', weightValue, { step: '0.5' })}
                  {numField('rest_seconds', 'Descanso (seg)', '90', restSecondsValue)}
                </div>

                {/* Notes */}
                <TextField className="w-full" variant="secondary">
                  <Label>Notas</Label>
                  <TextArea
                    placeholder="Notas opcionales (técnica, variante, etc.)"
                    rows={2}
                    value={notesValue ?? ''}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                      form.setValue('notes', e.target.value)
                    }
                  />
                </TextField>
              </Modal.Body>

              <Modal.Footer>
                <Button variant="tertiary" slot="close">
                  Cancelar
                </Button>
                <Button
                  onPress={() => form.handleSubmit(handleSubmit)()}
                  variant="primary"
                  isDisabled={form.formState.isSubmitting || !form.formState.isValid}
                  isPending={form.formState.isSubmitting}
                >
                  <Icon icon="lucide:save" className="size-4" />
                  {form.formState.isSubmitting ? 'Guardando…' : 'Guardar ejercicio'}
                </Button>
              </Modal.Footer>
            </form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
