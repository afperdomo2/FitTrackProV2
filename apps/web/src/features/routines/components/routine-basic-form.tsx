'use client';

import { Button, Input, Label, TextArea, TextField } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { routineSchema, type RoutineFormData } from '../validators';

interface RoutineBasicFormProps {
  defaultValues?: Partial<RoutineFormData>;
  onSubmit: (data: RoutineFormData) => Promise<void>;
  isSubmitting?: boolean;
  submitLabel?: string;
}

export function RoutineBasicForm({
  defaultValues,
  onSubmit,
  isSubmitting,
  submitLabel = 'Guardar',
}: RoutineBasicFormProps) {
  const form = useForm<RoutineFormData>({
    resolver: zodResolver(routineSchema),
    mode: 'onChange',
    defaultValues: { name: '', description: '', ...defaultValues },
  });

  useEffect(() => {
    if (defaultValues) form.reset({ name: '', description: '', ...defaultValues });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues?.name, defaultValues?.description]);

  const nameValue = useWatch({ control: form.control, name: 'name' });
  const descriptionValue = useWatch({ control: form.control, name: 'description' });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <TextField className="w-full" variant="secondary" isInvalid={!!form.formState.errors.name}>
        <Label>
          Nombre <span className="text-danger ml-0.5">*</span>
        </Label>
        <Input
          placeholder="Ej. Hipertrofia 3x semana"
          value={nameValue}
          onChange={(e) => form.setValue('name', e.target.value, { shouldValidate: true })}
        />
      </TextField>
      {form.formState.errors.name && (
        <p className="text-xs text-danger -mt-3">{form.formState.errors.name.message}</p>
      )}

      <TextField className="w-full" variant="secondary">
        <Label>Descripción</Label>
        <TextArea
          placeholder="Descripción breve de la rutina (opcional)"
          rows={3}
          value={descriptionValue ?? ''}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            form.setValue('description', e.target.value)
          }
        />
      </TextField>

      <Button
        type="submit"
        variant="primary"
        isDisabled={isSubmitting || !form.formState.isValid}
        isPending={isSubmitting}
        className="self-end"
      >
        <Icon icon="lucide:save" className="size-4" />
        {isSubmitting ? 'Guardando…' : submitLabel}
      </Button>
    </form>
  );
}
