import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Missing Supabase configuration. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.'
  );
}

type AuthStorage = {
  getItem: (key: string) => string | null | Promise<string | null>;
  setItem: (key: string, value: string) => void | Promise<void>;
  removeItem: (key: string) => void | Promise<void>;
};

const projectRef = new URL(supabaseUrl).hostname.split('.')[0];
const authStorageKey = `sb-${projectRef}-auth-token`;

const memoryStorage: AuthStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

// Avoid touching localStorage during Expo Router web SSR while still using it
// in the browser for persistent sessions.
const webStorage: AuthStorage =
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
    ? {
        getItem: (key) => window.localStorage.getItem(key),
        setItem: (key, value) => window.localStorage.setItem(key, value),
        removeItem: (key) => window.localStorage.removeItem(key),
      }
    : memoryStorage;

const baseStorage: AuthStorage = Platform.OS === 'web' ? webStorage : AsyncStorage;

// "Remember Me" controls whether the session is written to persistent storage.
let persistAuthSession = true;

const authStorage: AuthStorage = {
  getItem: (key) => (persistAuthSession ? baseStorage.getItem(key) : Promise.resolve(null)),
  setItem: (key, value) =>
    persistAuthSession ? baseStorage.setItem(key, value) : Promise.resolve(),
  removeItem: (key) => baseStorage.removeItem(key),
};

export async function setRememberSession(remember: boolean) {
  persistAuthSession = remember;

  if (!remember) {
    await baseStorage.removeItem(authStorageKey);
  }
}

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    storage: authStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
