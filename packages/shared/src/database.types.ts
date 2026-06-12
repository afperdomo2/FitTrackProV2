export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '14.5';
  };
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string;
          created_at: string | null;
          details: Json | null;
          entity_id: string | null;
          entity_type: string;
          id: string;
          user_id: string | null;
        };
        Insert: {
          action: string;
          created_at?: string | null;
          details?: Json | null;
          entity_id?: string | null;
          entity_type: string;
          id?: string;
          user_id?: string | null;
        };
        Update: {
          action?: string;
          created_at?: string | null;
          details?: Json | null;
          entity_id?: string | null;
          entity_type?: string;
          id?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      client_routine_assignments: {
        Row: {
          client_id: string;
          created_at: string;
          end_date: string | null;
          id: string;
          is_active: boolean;
          routine_id: string;
          start_date: string;
          trainer_notes: string | null;
          updated_at: string;
        };
        Insert: {
          client_id: string;
          created_at?: string;
          end_date?: string | null;
          id?: string;
          is_active?: boolean;
          routine_id: string;
          start_date: string;
          trainer_notes?: string | null;
          updated_at?: string;
        };
        Update: {
          client_id?: string;
          created_at?: string;
          end_date?: string | null;
          id?: string;
          is_active?: boolean;
          routine_id?: string;
          start_date?: string;
          trainer_notes?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'client_routine_assignments_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'client_routine_assignments_routine_id_fkey';
            columns: ['routine_id'];
            isOneToOne: false;
            referencedRelation: 'routines';
            referencedColumns: ['id'];
          },
        ];
      };
      clients: {
        Row: {
          birth_date: string | null;
          created_at: string;
          fitness_level: string | null;
          goal: string | null;
          height: number | null;
          id: string;
          is_active: boolean;
          profile_id: string;
          trainer_id: string;
          updated_at: string;
          weight: number | null;
        };
        Insert: {
          birth_date?: string | null;
          created_at?: string;
          fitness_level?: string | null;
          goal?: string | null;
          height?: number | null;
          id?: string;
          is_active?: boolean;
          profile_id: string;
          trainer_id: string;
          updated_at?: string;
          weight?: number | null;
        };
        Update: {
          birth_date?: string | null;
          created_at?: string;
          fitness_level?: string | null;
          goal?: string | null;
          height?: number | null;
          id?: string;
          is_active?: boolean;
          profile_id?: string;
          trainer_id?: string;
          updated_at?: string;
          weight?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'clients_trainer_id_fkey';
            columns: ['trainer_id'];
            isOneToOne: false;
            referencedRelation: 'trainers';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'clients_user_id_fkey';
            columns: ['profile_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      exercises: {
        Row: {
          created_at: string;
          description: string | null;
          equipment: string | null;
          id: string;
          image_url: string | null;
          is_active: boolean;
          muscle_group: string;
          name: string;
          secondary_muscles: string[] | null;
          trainer_id: string;
          updated_at: string;
          video_url: string | null;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          equipment?: string | null;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          muscle_group: string;
          name: string;
          secondary_muscles?: string[] | null;
          trainer_id: string;
          updated_at?: string;
          video_url?: string | null;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          equipment?: string | null;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          muscle_group?: string;
          name?: string;
          secondary_muscles?: string[] | null;
          trainer_id?: string;
          updated_at?: string;
          video_url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'exercises_trainer_id_fkey';
            columns: ['trainer_id'];
            isOneToOne: false;
            referencedRelation: 'trainers';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          email: string;
          id: string;
          must_change_password: boolean;
          name: string;
          role: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          email: string;
          id: string;
          must_change_password?: boolean;
          name: string;
          role: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          id?: string;
          must_change_password?: boolean;
          name?: string;
          role?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      routine_day_exercises: {
        Row: {
          exercise_id: string;
          exercise_order: number;
          id: string;
          notes: string | null;
          reps_max: number | null;
          reps_min: number | null;
          rest_seconds: number | null;
          routine_day_id: string;
          sets: number;
          weight: number | null;
        };
        Insert: {
          exercise_id: string;
          exercise_order: number;
          id?: string;
          notes?: string | null;
          reps_max?: number | null;
          reps_min?: number | null;
          rest_seconds?: number | null;
          routine_day_id: string;
          sets: number;
          weight?: number | null;
        };
        Update: {
          exercise_id?: string;
          exercise_order?: number;
          id?: string;
          notes?: string | null;
          reps_max?: number | null;
          reps_min?: number | null;
          rest_seconds?: number | null;
          routine_day_id?: string;
          sets?: number;
          weight?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: 'routine_day_exercises_exercise_id_fkey';
            columns: ['exercise_id'];
            isOneToOne: false;
            referencedRelation: 'exercises';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'routine_day_exercises_routine_day_id_fkey';
            columns: ['routine_day_id'];
            isOneToOne: false;
            referencedRelation: 'routine_days';
            referencedColumns: ['id'];
          },
        ];
      };
      routine_days: {
        Row: {
          created_at: string;
          day_order: number;
          id: string;
          name: string;
          notes: string | null;
          routine_id: string;
          week_days: number[];
        };
        Insert: {
          created_at?: string;
          day_order: number;
          id?: string;
          name: string;
          notes?: string | null;
          routine_id: string;
          week_days?: number[];
        };
        Update: {
          created_at?: string;
          day_order?: number;
          id?: string;
          name?: string;
          notes?: string | null;
          routine_id?: string;
          week_days?: number[];
        };
        Relationships: [
          {
            foreignKeyName: 'routine_days_routine_id_fkey';
            columns: ['routine_id'];
            isOneToOne: false;
            referencedRelation: 'routines';
            referencedColumns: ['id'];
          },
        ];
      };
      routines: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          is_template: boolean;
          name: string;
          source_template_id: string | null;
          trainer_id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_template?: boolean;
          name: string;
          source_template_id?: string | null;
          trainer_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          is_template?: boolean;
          name?: string;
          source_template_id?: string | null;
          trainer_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'routines_source_template_id_fkey';
            columns: ['source_template_id'];
            isOneToOne: false;
            referencedRelation: 'routines';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'routines_trainer_id_fkey';
            columns: ['trainer_id'];
            isOneToOne: false;
            referencedRelation: 'trainers';
            referencedColumns: ['id'];
          },
        ];
      };
      trainers: {
        Row: {
          created_at: string;
          current_clients_count: number;
          id: string;
          is_active: boolean;
          max_clients_limit: number;
          profile_id: string;
          speciality: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          current_clients_count?: number;
          id?: string;
          is_active?: boolean;
          max_clients_limit?: number;
          profile_id: string;
          speciality?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          current_clients_count?: number;
          id?: string;
          is_active?: boolean;
          max_clients_limit?: number;
          profile_id?: string;
          speciality?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'trainers_profile_id_fkey';
            columns: ['profile_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      workout_log_exercises: {
        Row: {
          exercise_id: string;
          id: string;
          notes: string | null;
          reps_completed: number | null;
          routine_day_exercise_id: string;
          sets_completed: number | null;
          weight_used: number | null;
          workout_log_id: string;
        };
        Insert: {
          exercise_id: string;
          id?: string;
          notes?: string | null;
          reps_completed?: number | null;
          routine_day_exercise_id: string;
          sets_completed?: number | null;
          weight_used?: number | null;
          workout_log_id: string;
        };
        Update: {
          exercise_id?: string;
          id?: string;
          notes?: string | null;
          reps_completed?: number | null;
          routine_day_exercise_id?: string;
          sets_completed?: number | null;
          weight_used?: number | null;
          workout_log_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'workout_log_exercises_exercise_id_fkey';
            columns: ['exercise_id'];
            isOneToOne: false;
            referencedRelation: 'exercises';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'workout_log_exercises_routine_day_exercise_id_fkey';
            columns: ['routine_day_exercise_id'];
            isOneToOne: false;
            referencedRelation: 'routine_day_exercises';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'workout_log_exercises_workout_log_id_fkey';
            columns: ['workout_log_id'];
            isOneToOne: false;
            referencedRelation: 'workout_logs';
            referencedColumns: ['id'];
          },
        ];
      };
      workout_logs: {
        Row: {
          assignment_id: string;
          client_id: string;
          completed_at: string | null;
          created_at: string;
          date: string;
          general_notes: string | null;
          id: string;
          routine_day_id: string;
          started_at: string | null;
        };
        Insert: {
          assignment_id: string;
          client_id: string;
          completed_at?: string | null;
          created_at?: string;
          date: string;
          general_notes?: string | null;
          id?: string;
          routine_day_id: string;
          started_at?: string | null;
        };
        Update: {
          assignment_id?: string;
          client_id?: string;
          completed_at?: string | null;
          created_at?: string;
          date?: string;
          general_notes?: string | null;
          id?: string;
          routine_day_id?: string;
          started_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'workout_logs_assignment_id_fkey';
            columns: ['assignment_id'];
            isOneToOne: false;
            referencedRelation: 'client_routine_assignments';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'workout_logs_client_id_fkey';
            columns: ['client_id'];
            isOneToOne: false;
            referencedRelation: 'clients';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'workout_logs_routine_day_id_fkey';
            columns: ['routine_day_id'];
            isOneToOne: false;
            referencedRelation: 'routine_days';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      custom_access_token_hook: { Args: { event: Json }; Returns: Json };
      get_user_role: { Args: never; Returns: string };
      get_user_sessions: {
        Args: { p_user_id: string };
        Returns: {
          aal: string;
          created_at: string;
          id: string;
          not_after: string;
          updated_at: string;
        }[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema['Enums']
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
