'use client';

import { Button } from '@heroui/react';
import { Icon } from '@iconify/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { RoutineDayItem } from './routine-day-item';
import { RoutineDayFormModal } from './routine-day-form-modal';
import { useCreateRoutineDay } from '../hooks/use-routine-queries';
import type { RoutineDayWithExercises } from '@fittrackpro/shared';
import type { RoutineDayFormData } from '../validators';

interface RoutineDayListProps {
  days: RoutineDayWithExercises[];
  routineId: string;
}

export function RoutineDayList({ days, routineId }: RoutineDayListProps) {
  const [addDayOpen, setAddDayOpen] = useState(false);
  const createDay = useCreateRoutineDay(routineId);

  const handleAddDay = async (data: RoutineDayFormData) => {
    try {
      await createDay.mutateAsync({
        name: data.name,
        day_order: days.length + 1,
        week_days: data.week_days,
        notes: data.notes ?? null,
      });
      toast.success('Día agregado');
    } catch {
      toast.error('Error al agregar el día');
      throw new Error('create failed');
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Días de entrenamiento</h2>
        <Button variant="secondary" size="sm" onPress={() => setAddDayOpen(true)}>
          <Icon icon="lucide:plus" className="size-4" />
          Agregar día
        </Button>
      </div>

      {days.length === 0 && (
        <div className="rounded-xl border border-dashed border-border py-10 text-center">
          <Icon icon="lucide:calendar-plus" className="size-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Sin días configurados. Agrega el primero.</p>
        </div>
      )}

      {days.map((day) => (
        <RoutineDayItem key={day.id} day={day} routineId={routineId} />
      ))}

      <RoutineDayFormModal
        isOpen={addDayOpen}
        onClose={() => setAddDayOpen(false)}
        onSubmit={handleAddDay}
      />
    </div>
  );
}
