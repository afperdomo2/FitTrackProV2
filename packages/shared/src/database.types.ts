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
