import type { Role } from '@fittrackpro/shared';

export interface TrainerRow {
  id: string;
  profile_id: string;
  is_active: boolean;
  speciality: string | null;
  created_at: string;
  updated_at: string;
  profiles: {
    name: string;
    email: string;
    role: Role;
  };
}

export interface TrainerListResponse {
  data: TrainerRow[];
  meta: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}
