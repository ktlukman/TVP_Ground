import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import {
  changeAccountPassword,
  fetchProfile,
  profileFromUser,
  signOut as signOutUser,
  updateUserProfile,
  type AccountActionResult,
  type ProfileUpdateResult,
  type UpdateProfileInput,
  type UserProfile,
} from '@/lib/auth';
import { supabase } from '@/lib/supabase';

type AuthContextValue = {
  session: Session | null;
  profile: UserProfile | null;
  isInitializing: boolean;
  updateProfile: (input: UpdateProfileInput) => Promise<ProfileUpdateResult>;
  changePassword: (input: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<AccountActionResult>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let isMounted = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) {
        return;
      }
      setSession(data.session);
      setProfile(data.session?.user ? profileFromUser(data.session.user) : null);
      setIsInitializing(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setProfile((current) => {
        if (!nextSession?.user) {
          return null;
        }
        // Keep the database-backed profile across token refreshes/updates for the
        // same user instead of reverting to potentially stale auth metadata.
        if (current && current.id === nextSession.user.id) {
          return current;
        }
        return profileFromUser(nextSession.user);
      });
      setIsInitializing(false);
    });

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const userId = session?.user.id ?? null;

  useEffect(() => {
    if (!userId) {
      return;
    }

    let isMounted = true;

    void fetchProfile(userId).then((databaseProfile) => {
      if (isMounted && databaseProfile) {
        setProfile(databaseProfile);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [userId]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      profile,
      isInitializing,
      updateProfile: async (input) => {
        const userId = session?.user.id;
        if (!userId) {
          return { ok: false, message: 'Please log in to update your profile.' };
        }

        const result = await updateUserProfile(userId, input);
        if (result.ok) {
          setProfile(result.profile);
        }
        return result;
      },
      changePassword: (input) => changeAccountPassword(input),
      signOut: async () => {
        await signOutUser();
        setSession(null);
        setProfile(null);
      },
    }),
    [session, profile, isInitializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
}
