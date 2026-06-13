import type { Role } from './types';
import type {
  RoutineRow,
  RoutineDayRow,
  RoutineDayExerciseRow,
  ExerciseRow,
  ClientRoutineAssignmentRow,
} from './database-overrides';

export interface ClientWithProfile {
  id: string;
  profile_id: string;
  trainer_id: string;
  is_active: boolean;
  goal: string | null;
  fitness_level: string | null;
  weight: number | null;
  height: number | null;
  birth_date: string | null;
  created_at: string;
  updated_at: string;
  profiles: {
    name: string;
    email: string;
    role: Role;
  };
}

export interface UserRow {
  id: string;
  email: string;
  name: string;
  role: Role;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TrainerWithProfile {
  id: string;
  profile_id: string;
  is_active: boolean;
  speciality: string | null;
  created_at: string;
  updated_at: string;
  current_clients_count: number;
  max_clients_limit: number;
  profiles: {
    name: string;
    email: string;
    role: Role;
  };
}

// ── Routines ──────────────────────────────────────────────────────────────────

export interface RoutineDayExerciseWithExercise extends RoutineDayExerciseRow {
  exercises: Pick<ExerciseRow, 'id' | 'name' | 'muscle_group'>;
}

export interface RoutineDayWithExercises extends RoutineDayRow {
  routine_day_exercises: RoutineDayExerciseWithExercise[];
}

export interface RoutineWithDays extends RoutineRow {
  routine_days: RoutineDayWithExercises[];
}

// ── Client Assignments ────────────────────────────────────────────────────────

export interface ClientAssignmentWithRoutine extends ClientRoutineAssignmentRow {
  routines: RoutineWithDays;
  clients: {
    id: string;
    profiles: {
      name: string;
    };
  };
}
