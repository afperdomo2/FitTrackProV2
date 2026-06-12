import { z } from 'zod';

// ── Routine ───────────────────────────────────────────────────────────────────

export const routineSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  description: z.string().optional().or(z.literal('')),
});

export type RoutineFormData = z.infer<typeof routineSchema>;

// ── Routine Day ───────────────────────────────────────────────────────────────

export const routineDaySchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  week_days: z.array(z.number().int().min(1).max(7)).min(1, 'Selecciona al menos un día'),
  notes: z.string().optional().or(z.literal('')),
});

export type RoutineDayFormData = z.infer<typeof routineDaySchema>;

// ── Routine Day Exercise ──────────────────────────────────────────────────────

export const routineExerciseSchema = z
  .object({
    exercise_id: z.string().min(1, 'Selecciona un ejercicio'),
    sets: z.number().int().min(1, 'Mínimo 1 serie'),
    reps_min: z.number().int().min(1).nullable().optional(),
    reps_max: z.number().int().min(1).nullable().optional(),
    weight: z.number().min(0).nullable().optional(),
    rest_seconds: z.number().int().min(0).nullable().optional(),
    notes: z.string().optional().or(z.literal('')),
  })
  .refine(
    (data) => {
      if (data.reps_min != null && data.reps_max != null) {
        return data.reps_max >= data.reps_min;
      }
      return true;
    },
    { message: 'Reps máx debe ser ≥ reps mín', path: ['reps_max'] },
  );

export type RoutineExerciseFormData = z.infer<typeof routineExerciseSchema>;
