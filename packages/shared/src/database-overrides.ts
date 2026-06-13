import type { Database } from './database.types';
import type { Role } from './types';

type NarrowRole<T> = {
  [K in keyof T]: K extends 'role' ? Role : T[K];
};

export interface DatabaseOverrides extends Database {
  public: Omit<Database['public'], 'Tables'> & {
    Tables: Omit<Database['public']['Tables'], 'profiles'> & {
      profiles: {
        Row: NarrowRole<Database['public']['Tables']['profiles']['Row']>;
        Insert: NarrowRole<Database['public']['Tables']['profiles']['Insert']>;
        Update: NarrowRole<Database['public']['Tables']['profiles']['Update']>;
        Relationships: Database['public']['Tables']['profiles']['Relationships'];
      };
      clients: {
        Row: {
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
        };
        Insert: {
          id?: string;
          profile_id: string;
          trainer_id: string;
          is_active?: boolean;
          goal?: string | null;
          fitness_level?: string | null;
          weight?: number | null;
          height?: number | null;
          birth_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          trainer_id?: string;
          is_active?: boolean;
          goal?: string | null;
          fitness_level?: string | null;
          weight?: number | null;
          height?: number | null;
          birth_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'clients_trainer_id_fkey';
            columns: ['trainer_id'];
            referencedRelation: 'trainers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'clients_user_id_fkey';
            columns: ['profile_id'];
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
    };
  };
}

export type ProfileRow = DatabaseOverrides['public']['Tables']['profiles']['Row'];
export type ProfileInsert = DatabaseOverrides['public']['Tables']['profiles']['Insert'];
export type ProfileUpdate = DatabaseOverrides['public']['Tables']['profiles']['Update'];

export type ExerciseRow = DatabaseOverrides['public']['Tables']['exercises']['Row'];
export type ExerciseInsert = DatabaseOverrides['public']['Tables']['exercises']['Insert'];
export type ExerciseUpdate = DatabaseOverrides['public']['Tables']['exercises']['Update'];

export type TrainerRow = DatabaseOverrides['public']['Tables']['trainers']['Row'];
export type TrainerInsert = DatabaseOverrides['public']['Tables']['trainers']['Insert'];
export type TrainerUpdate = DatabaseOverrides['public']['Tables']['trainers']['Update'];

export type ClientRow = DatabaseOverrides['public']['Tables']['clients']['Row'];
export type ClientInsert = DatabaseOverrides['public']['Tables']['clients']['Insert'];
export type ClientUpdate = DatabaseOverrides['public']['Tables']['clients']['Update'];

// ── Routines ──────────────────────────────────────────────────────────────────

export type RoutineRow = Database['public']['Tables']['routines']['Row'];
export type RoutineInsert = Database['public']['Tables']['routines']['Insert'];
export type RoutineUpdate = Database['public']['Tables']['routines']['Update'];

export type RoutineDayRow = Database['public']['Tables']['routine_days']['Row'];
export type RoutineDayInsert = Database['public']['Tables']['routine_days']['Insert'];
export type RoutineDayUpdate = Database['public']['Tables']['routine_days']['Update'];

export type RoutineDayExerciseRow = Database['public']['Tables']['routine_day_exercises']['Row'];
export type RoutineDayExerciseInsert =
  Database['public']['Tables']['routine_day_exercises']['Insert'];
export type RoutineDayExerciseUpdate =
  Database['public']['Tables']['routine_day_exercises']['Update'];

// ── Client Routine Assignments ────────────────────────────────────────────────

export type ClientRoutineAssignmentRow =
  Database['public']['Tables']['client_routine_assignments']['Row'];
export type ClientRoutineAssignmentInsert =
  Database['public']['Tables']['client_routine_assignments']['Insert'];
export type ClientRoutineAssignmentUpdate =
  Database['public']['Tables']['client_routine_assignments']['Update'];
