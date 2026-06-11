import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) {
    return NextResponse.json({ success: false, message: 'No autorizado' }, { status: 401 });
  }

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    return NextResponse.json(
      { success: false, message: 'SUPABASE_SERVICE_ROLE_KEY no configurada' },
      { status: 500 },
    );
  }

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    { auth: { persistSession: false } },
  );

  const { data: sessions, error: rpcError } = await supabaseAdmin.rpc('get_user_sessions', {
    p_user_id: user.id,
  });

  if (rpcError) {
    return NextResponse.json(
      { success: false, message: rpcError.message },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true, data: sessions ?? [] });
}
