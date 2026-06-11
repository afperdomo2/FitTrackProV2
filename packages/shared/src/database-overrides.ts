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
