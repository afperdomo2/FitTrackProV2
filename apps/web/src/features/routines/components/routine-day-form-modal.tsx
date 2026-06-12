'use client';

import { Button, Chip, Input, Label, Modal, TextArea, TextField } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { routineDaySchema, type RoutineDayFormData } from '../validators';
import { WEEK_DAYS } from '../constants';
import type { RoutineDayRow } from '@fittrackpro/shared';

interface RoutineDayFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: RoutineDayFormData) => Promise<void>;
  day?: RoutineDayRow;
}

export function RoutineDayFormModal({ isOpen, onClose, onSubmit, day }: RoutineDayFormModalProps) {
  const isEdit = !!day;

  const form = useForm<RoutineDayFormData>({
    resolver: zodResolver(routineDaySchema),
    mode: 'onChange',
    defaultValues: { name: '', week_days: [], notes: '' },
  });

  useEffect(() => {
    if (isOpen) {
      form.reset(
        day
          ? { name: day.name, week_days: day.week_days ?? [], notes: day.notes ?? '' }
          : { name: '', week_days: [], notes: '' },
      );
    }
  }, [isOpen, day, form]);

  const nameValue = useWatch({ control: form.control, name: 'name' });
  const selectedDays = useWatch({ control: form.control, name: 'week_days' }) ?? [];
  const notesValue = useWatch({ control: form.control, name: 'notes' });

  const toggleDay = (value: number) => {
    const current = form.getValues('week_days') ?? [];
    const next = current.includes(value)
      ? current.filter((d) => d !== value)
      : [...current, value].sort((a, b) => a - b);
    form.setValue('week_days', next, { shouldValidate: true });
  };

  const handleSubmit = async (data: RoutineDayFormData) => {
    await onSubmit(data);
    onClose();
  };

  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={(open) => !open && onClose()}>
        <Modal.Container placement="center" size="sm">
          <Modal.Dialog className="animate-scale-in">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading className="font-display">
                {isEdit ? 'Editar día' : 'Agregar día de entrenamiento'}
              </Modal.Heading>
            </Modal.Header>

            <form onSubmit={form.handleSubmit(handleSubmit)}>
              <Modal.Body className="flex flex-col gap-4">
                <TextField
                  className="w-full"
                  variant="secondary"
                  isInvalid={!!form.formState.errors.name}
                >
                  <Label>
                    Nombre del día <span className="text-danger ml-0.5">*</span>
                  </Label>
                  <Input
                    placeholder="Ej. Pierna, Pecho y Hombros, Cardio"
                    value={nameValue}
                    onChange={(e) =>
                      form.setValue('name', e.target.value, { shouldValidate: true })
                    }
                  />
                </TextField>
                {form.formState.errors.name && (
                  <p className="text-xs text-danger -mt-3">{form.formState.errors.name.message}</p>
                )}

                <div className="flex flex-col gap-2">
                  <Label>
                    Días de la semana <span className="text-danger ml-0.5">*</span>
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {WEEK_DAYS.map((wd) => {
                      const active = selectedDays.includes(wd.value);
                      return (
                        <button
                          key={wd.value}
                          type="button"
                          onClick={() => toggleDay(wd.value)}
                          aria-pressed={active}
                          className="focus:outline-none"
                        >
                          <Chip
                            color={active ? 'accent' : 'default'}
                            variant={active ? 'secondary' : 'soft'}
                            className="cursor-pointer select-none transition-colors"
                          >
                            {wd.short}
                          </Chip>
                        </button>
                      );
                    })}
                  </div>
                  {form.formState.errors.week_days && (
                    <p className="text-xs text-danger">{form.formState.errors.week_days.message}</p>
                  )}
                </div>

                <TextField className="w-full" variant="secondary">
                  <Label>Notas</Label>
                  <TextArea
                    placeholder="Notas opcionales para este día"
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
                  {form.formState.isSubmitting ? 'Guardando…' : 'Guardar día'}
                </Button>
              </Modal.Footer>
            </form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
