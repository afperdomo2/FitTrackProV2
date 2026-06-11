import { createBrowserClient } from '@supabase/ssr';
import type { DatabaseOverrides } from '@fittrackpro/shared';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Faltan variables de entorno de Supabase. ' +
      'Configurá NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY en .env',
  );
}

export const supabase = createBrowserClient<DatabaseOverrides>(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      autoRefreshToken: true,
    },
  },
);
