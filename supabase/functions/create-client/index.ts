import { createClient } from 'npm:@supabase/supabase-js@2';

const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  { auth: { persistSession: false } },
);

const supabaseAnon = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_ANON_KEY')!,
  { auth: { persistSession: false } },
);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': '*',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    const requestHeaders = req.headers.get('Access-Control-Request-Headers');
    return new Response(null, {
      status: 204,
      headers: { ...corsHeaders, 'Access-Control-Allow-Headers': requestHeaders ?? '*' },
    });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'No autorizado' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const jwt = authHeader.replace('Bearer ', '');

  const {
    data: { user: caller },
    error: jwtError,
  } = await supabaseAnon.auth.getUser(jwt);
  if (jwtError || !caller) {
    return new Response(JSON.stringify({ error: 'Token inválido' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
  const callerId = caller.id;

  const { data: callerProfile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', callerId)
    .single();

  if (!callerProfile || callerProfile.role !== 'trainer') {
    return new Response(JSON.stringify({ error: 'Solo los entrenadores pueden crear clientes' }), {
      status: 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const { email, name, goal, fitness_level, weight, height, birth_date } = await req.json();

    if (!email || !name) {
      return new Response(JSON.stringify({ error: 'email y name son requeridos' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: trainer } = await supabaseAdmin
      .from('trainers')
      .select('id, current_clients_count, max_clients_limit')
      .eq('profile_id', callerId)
      .single();

    if (!trainer) {
      return new Response(JSON.stringify({ error: 'Entrenador no encontrado' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (trainer.current_clients_count >= trainer.max_clients_limit) {
      return new Response(
        JSON.stringify({
          error: `Has alcanzado el límite de ${trainer.max_clients_limit} clientes. No puedes crear más.`,
        }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const defaultPassword = Deno.env.get('CLIENT_DEFAULT_PASSWORD');

    if (!defaultPassword) {
      return new Response(JSON.stringify({ error: 'CLIENT_DEFAULT_PASSWORD no configurado' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const authRes = await supabaseAnon.auth.signUp({
      email,
      password: defaultPassword,
      options: { data: { name } },
    });

    if (authRes.error) {
      return new Response(JSON.stringify({ error: authRes.error.message }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!authRes.data.user) {
      return new Response(JSON.stringify({ error: 'No se pudo crear el usuario' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userId = authRes.data.user.id;

    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert({ id: userId, name, role: 'client', email, must_change_password: true });

    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return new Response(JSON.stringify({ error: profileError.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: client, error: clientError } = await supabaseAdmin
      .from('clients')
      .insert({
        profile_id: userId,
        trainer_id: trainer.id,
        goal: goal ?? null,
        fitness_level: fitness_level ?? null,
        weight: weight ?? null,
        height: height ?? null,
        birth_date: birth_date ?? null,
      })
      .select('*, profiles(name, email, role)')
      .single();

    if (clientError) {
      await supabaseAdmin.from('profiles').delete().eq('id', userId);
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return new Response(JSON.stringify({ error: clientError.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ...client, defaultPassword }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Error interno' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
