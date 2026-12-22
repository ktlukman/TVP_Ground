import type { Session, User } from '@supabase/supabase-js';
import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js';

import { setRememberSession, supabase } from '@/lib/supabase';

export type UserProfile = {
  id: string;
  fullName: string;
  mobile: string;
  email: string | null;
};

export type AuthActionResult =
  | { ok: true; session: Session | null }
  | { ok: false; message: string };

type AuthFunctionResponse = {
  success?: boolean;
  session?: {
    access_token: string;
    refresh_token: string;
  } | null;
  profile?: UserProfile | null;
  error?: string;
  code?: string;
};

type ProfileRow = {
  id: string;
  full_name: string;
  mobile: string;
  email: string | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function getFunctionErrorMessage(error: unknown) {
  if (error instanceof FunctionsHttpError) {
    try {
      const payload: unknown = await error.context.json();
      if (isRecord(payload) && typeof payload.error === 'string') {
        return payload.error;
      }
    } catch {
      // Fall through to the generic message when the response is not JSON.
    }
    return 'Something went wrong. Please try again.';
  }

  if (error instanceof FunctionsFetchError) {
    return 'Unable to reach the server. Please check your internet connection and try again.';
  }

  return 'Something went wrong. Please try again.';
}

async function invokeAuthAction(body: Record<string, unknown>) {
  try {
    const { data, error } = await supabase.functions.invoke<AuthFunctionResponse>('auth', {
      body,
    });

    if (error) {
      return { ok: false as const, message: await getFunctionErrorMessage(error) };
    }
    if (!data?.success) {
      return {
        ok: false as const,
        message: data?.error ?? 'Something went wrong. Please try again.',
      };
    }

    return { ok: true as const, data };
  } catch {
    return {
      ok: false as const,
      message: 'Unable to reach the server. Please check your internet connection and try again.',
    };
  }
}

async function applySession(session: { access_token: string; refresh_token: string } | null) {
  if (!session) {
    return null;
  }

  const { data, error } = await supabase.auth.setSession({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
  });

  if (error || !data.session) {
    return null;
  }

  return data.session;
}

export async function registerAccount(params: {
  fullName: string;
  mobile: string;
  email: string;
  password: string;
  acceptedTerms: boolean;
}): Promise<AuthActionResult> {
  const result = await invokeAuthAction({
    action: 'register',
    fullName: params.fullName,
    mobile: params.mobile,
    email: params.email,
    password: params.password,
    acceptedTerms: params.acceptedTerms,
  });

  if (!result.ok) {
    return result;
  }

  await setRememberSession(true);
  const session = await applySession(result.data.session ?? null);

  if (result.data.session && !session) {
    return {
      ok: false,
      message:
        'Your account was created, but we could not sign you in automatically. Please log in.',
    };
  }

  return { ok: true, session };
}

export async function loginAccount(params: {
  identifier: string;
  password: string;
  rememberMe: boolean;
}): Promise<AuthActionResult> {
  const result = await invokeAuthAction({
    action: 'login',
    identifier: params.identifier,
    password: params.password,
  });

  if (!result.ok) {
    return result;
  }

  await setRememberSession(params.rememberMe);
  const session = await applySession(result.data.session ?? null);

  if (!session) {
    return {
      ok: false,
      message: 'Unable to start your session. Please try again.',
    };
  }

  return { ok: true, session };
}

export function profileFromUser(user: User): UserProfile {
  const metadata = user.user_metadata ?? {};

  return {
    id: user.id,
    fullName: typeof metadata.full_name === 'string' ? metadata.full_name : '',
    mobile: typeof metadata.mobile === 'string' ? metadata.mobile : '',
    email: typeof metadata.email === 'string' ? metadata.email : null,
  };
}

export async function fetchProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, mobile, email')
    .eq('id', userId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const profile = data as ProfileRow;

  return {
    id: profile.id,
    fullName: profile.full_name,
    mobile: profile.mobile,
    email: profile.email,
  };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    await supabase.auth.signOut({ scope: 'local' });
  }
}
