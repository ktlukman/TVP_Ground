import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

// Mobile-only accounts use a deterministic internal email so Supabase Auth
// can issue email/password sessions without an SMS provider. The real contact
// email (optional) lives on public.profiles.
const MOBILE_AUTH_EMAIL_DOMAIN = 'mobile.tvpg.app';

type JsonRecord = Record<string, unknown>;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function fail(message: string, status: number, code?: string) {
  return json({ error: message, ...(code ? { code } : {}) }, status);
}

function normalizeMobile(raw: unknown) {
  if (typeof raw !== 'string') return null;

  const digits = raw.replace(/\D/g, '');
  let local = digits;

  if (digits.length === 12 && digits.startsWith('91')) {
    local = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    local = digits.slice(1);
  }

  if (!/^[6-9]\d{9}$/.test(local)) return null;

  return {
    local,
    e164: `+91${local}`,
    authEmail: `${local}@${MOBILE_AUTH_EMAIL_DOMAIN}`,
  };
}

function mobileToAuthEmail(e164: string) {
  const digits = e164.replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return `${local}@${MOBILE_AUTH_EMAIL_DOMAIN}`;
}

function readKeyDictionary(name: string) {
  const raw = Deno.env.get(name);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed.default ?? Object.values(parsed)[0] ?? null;
  } catch {
    return null;
  }
}

function getSupabaseEnv() {
  const url = Deno.env.get('SUPABASE_URL');
  const publishableKey =
    readKeyDictionary('SUPABASE_PUBLISHABLE_KEYS') ??
    Deno.env.get('SUPABASE_PUBLISHABLE_KEY') ??
    Deno.env.get('SUPABASE_ANON_KEY');
  const secretKey =
    readKeyDictionary('SUPABASE_SECRET_KEYS') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  return { url, publishableKey, secretKey };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return fail('Method not allowed.', 405);
  }

  let body: JsonRecord;
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return fail('Invalid request body.', 400);
    }
    body = parsed as JsonRecord;
  } catch {
    return fail('Invalid request body.', 400);
  }

  const action = body.action;
  if (action !== 'register' && action !== 'login' && action !== 'change_password') {
    return fail('Unsupported action.', 400);
  }

  const { url, publishableKey, secretKey } = getSupabaseEnv();
  if (!url || !publishableKey || !secretKey) {
    console.error('Missing Supabase environment configuration.', {
      hasUrl: Boolean(url),
      hasPublishableKey: Boolean(publishableKey),
      hasSecretKey: Boolean(secretKey),
    });
    return fail('Authentication service is not configured.', 500);
  }

  const admin = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const authClient = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  if (action === 'change_password') {
    const currentPassword =
      typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!currentPassword) {
      return fail('Please enter your current password.', 400);
    }
    if (newPassword.length < 6 || newPassword.length > 72) {
      return fail('New password must be at least 6 characters.', 400);
    }

    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return fail('Please log in to continue.', 401);
    }

    const { data: userData, error: userError } = await authClient.auth.getUser(token);
    if (userError || !userData.user) {
      return fail('Your session has expired. Please log in again.', 401);
    }

    const { data: profile, error: profileError } = await admin
      .from('profiles')
      .select('mobile')
      .eq('id', userData.user.id)
      .maybeSingle();

    if (profileError || !profile?.mobile) {
      console.error('Profile lookup during password change failed', profileError);
      return fail('Unable to update your password right now. Please try again.', 500);
    }

    const authEmail = mobileToAuthEmail(profile.mobile);
    const { error: verifyError } = await authClient.auth.signInWithPassword({
      email: authEmail,
      password: currentPassword,
    });

    if (verifyError) {
      if (typeof verifyError.status === 'number' && verifyError.status >= 500) {
        console.error('Password verification failed with server error', verifyError);
        return fail('Unable to update your password right now. Please try again.', 500);
      }
      return fail('Current password is incorrect.', 401);
    }

    const { error: updateError } = await admin.auth.admin.updateUserById(userData.user.id, {
      password: newPassword,
    });

    if (updateError) {
      console.error('Password update failed', updateError);
      return fail('Unable to update your password right now. Please try again.', 500);
    }

    return json({ success: true });
  }

  if (action === 'register') {
    const fullName =
      typeof body.fullName === 'string' ? body.fullName.trim().replace(/\s+/g, ' ') : '';
    const mobile = normalizeMobile(body.mobile);
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const acceptedTerms = body.acceptedTerms === true;

    if (!fullName || fullName.length > 120) {
      return fail('Please enter your full name and a valid 10-digit mobile number.', 400);
    }
    if (!mobile) {
      return fail('Please enter your full name and a valid 10-digit mobile number.', 400);
    }
    if (
      email &&
      (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    ) {
      return fail('Please enter a valid email address or leave it blank.', 400);
    }
    if (password.length < 6 || password.length > 72) {
      return fail('Passwords must be at least 6 characters and match.', 400);
    }
    if (!acceptedTerms) {
      return fail('Please accept the terms and conditions to register.', 400);
    }

    const { data: existingMobile, error: mobileCheckError } = await admin
      .from('profiles')
      .select('id')
      .eq('mobile', mobile.e164)
      .maybeSingle();

    if (mobileCheckError) {
      console.error('Mobile duplicate check failed', mobileCheckError);
      return fail('Unable to complete registration right now. Please try again.', 500);
    }
    if (existingMobile) {
      return fail('An account with this mobile number already exists.', 409, 'mobile_taken');
    }

    if (email) {
      const { data: existingEmail, error: emailCheckError } = await admin
        .from('profiles')
        .select('id')
        .eq('email', email)
        .maybeSingle();

      if (emailCheckError) {
        console.error('Email duplicate check failed', emailCheckError);
        return fail('Unable to complete registration right now. Please try again.', 500);
      }
      if (existingEmail) {
        return fail('An account with this email address already exists.', 409, 'email_taken');
      }
    }

    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: mobile.authEmail,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        mobile: mobile.e164,
        email: email || null,
      },
    });

    if (createError || !created.user) {
      console.error('Registration failed', createError);
      const message = createError?.message?.toLowerCase() ?? '';
      if (message.includes('already') || message.includes('registered')) {
        return fail('An account with this mobile number already exists.', 409, 'mobile_taken');
      }
      if (message.includes('password')) {
        return fail('Passwords must be at least 6 characters and match.', 400);
      }
      return fail('Unable to complete registration right now. Please try again.', 500);
    }

    const profile = {
      id: created.user.id,
      fullName,
      mobile: mobile.e164,
      email: email || null,
    };

    const { data: signInData, error: signInError } = await authClient.auth.signInWithPassword({
      email: mobile.authEmail,
      password,
    });

    if (signInError || !signInData.session) {
      console.error('Auto sign-in after registration failed', signInError);
      return json({ success: true, session: null, profile }, 201);
    }

    return json({ success: true, session: signInData.session, profile }, 201);
  }

  const identifier = typeof body.identifier === 'string' ? body.identifier.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!identifier || !password) {
    return fail('Please enter your mobile number/email and password.', 400);
  }
  if (identifier.length > 254 || password.length > 256) {
    return fail('Invalid mobile number/email or password.', 401, 'invalid_credentials');
  }

  let authEmail: string | null = null;

  if (identifier.includes('@')) {
    const { data: profile, error: lookupError } = await admin
      .from('profiles')
      .select('mobile')
      .eq('email', identifier.toLowerCase())
      .maybeSingle();

    if (lookupError) {
      console.error('Email lookup during login failed', lookupError);
      return fail('Unable to log in right now. Please try again.', 500);
    }
    if (profile?.mobile) {
      authEmail = mobileToAuthEmail(profile.mobile);
    }
  } else {
    const mobile = normalizeMobile(identifier);
    if (mobile) authEmail = mobile.authEmail;
  }

  if (!authEmail) {
    return fail('Invalid mobile number/email or password.', 401, 'invalid_credentials');
  }

  const { data: signInData, error: signInError } = await authClient.auth.signInWithPassword({
    email: authEmail,
    password,
  });

  if (signInError || !signInData.session) {
    if (signInError && typeof signInError.status === 'number' && signInError.status >= 500) {
      console.error('Login failed with server error', signInError);
      return fail('Unable to log in right now. Please try again.', 500);
    }
    return fail('Invalid mobile number/email or password.', 401, 'invalid_credentials');
  }

  return json({ success: true, session: signInData.session });
});
