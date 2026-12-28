import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AuthFooter } from '@/components/auth/auth-footer';
import { AuthHeading } from '@/components/auth/auth-heading';
import { AuthNotice, type AuthNoticeTone } from '@/components/auth/auth-notice';
import { AuthScreen } from '@/components/auth/auth-screen';
import { AuthSubmitButton } from '@/components/auth/auth-submit-button';
import { FormField } from '@/components/auth/form-field';
import { Colors, Typography } from '@/constants/theme';
import { useAdminSetupStatus } from '@/hooks/use-admin-setup-status';
import {
  configureAdminCredentials,
  fetchIsAdmin,
  getAdminUsernameFromSession,
} from '@/lib/admin';
import { useAuth } from '@/providers/auth-provider';

type Notice = {
  tone: AuthNoticeTone;
  message: string;
};

const ADMIN_USERNAME_PATTERN = /^[a-z0-9._-]{3,32}$/;

export default function AdminCredentialsScreen() {
  const { isInitializing } = useAuth();

  if (isInitializing) {
    return <LoadingScreen />;
  }

  return <AdminCredentialsContent />;
}

function AdminCredentialsContent() {
  const router = useRouter();
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const {
    status,
    configured,
    username: configuredUsername,
    message,
    retry,
  } = useAdminSetupStatus();
  const [verifiedAdminId, setVerifiedAdminId] = useState<string | null>(null);

  useEffect(() => {
    if (status !== 'ready' || !configured) {
      return;
    }

    if (!userId) {
      router.replace('/admin-login');
      return;
    }

    if (verifiedAdminId === userId) {
      return;
    }

    let isActive = true;

    void fetchIsAdmin().then((isAdmin) => {
      if (!isActive) {
        return;
      }

      if (isAdmin) {
        setVerifiedAdminId(userId);
        return;
      }

      router.replace('/admin-login');
    });

    return () => {
      isActive = false;
    };
  }, [status, configured, userId, verifiedAdminId, router]);

  if (status === 'loading') {
    return <LoadingScreen />;
  }

  if (status === 'error') {
    return (
      <AuthScreen>
        <AuthHeading
          title="Admin Credentials"
          subtitle="We could not check the admin configuration right now."
        />
        <AuthNotice tone="error" message={message} />
        <AuthSubmitButton label="Try Again" onPress={retry} />
        <AuthFooter
          prompt="Return to the"
          linkLabel="Admin Login"
          onPress={() => router.replace('/admin-login')}
        />
      </AuthScreen>
    );
  }

  if (!configured) {
    return <AdminCredentialsForm mode="setup" initialUsername="" />;
  }

  if (!userId || verifiedAdminId !== userId) {
    return <LoadingScreen />;
  }

  return (
    <AdminCredentialsForm
      key={`update-${userId}`}
      mode="update"
      initialUsername={configuredUsername ?? getAdminUsernameFromSession(session) ?? ''}
    />
  );
}

type AdminCredentialsFormProps = {
  mode: 'setup' | 'update';
  initialUsername: string;
};

function AdminCredentialsForm({ mode, initialUsername }: AdminCredentialsFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState(initialUsername);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isSetup = mode === 'setup';

  const handleSubmit = async () => {
    if (submitting) {
      return;
    }

    const normalizedUsername = username.trim().toLowerCase();

    if (!ADMIN_USERNAME_PATTERN.test(normalizedUsername)) {
      setSuccessMessage(null);
      setNotice({
        tone: 'error',
        message:
          'Username must be 3–32 characters using lowercase letters, numbers, dots, underscores, or hyphens.',
      });
      return;
    }

    if (password.length < 6 || password.length > 72) {
      setSuccessMessage(null);
      setNotice({
        tone: 'error',
        message: 'Admin password must be at least 6 characters.',
      });
      return;
    }

    if (password !== confirmPassword) {
      setSuccessMessage(null);
      setNotice({ tone: 'error', message: 'Passwords do not match.' });
      return;
    }

    setNotice(null);
    setSuccessMessage(null);
    setSubmitting(true);

    const result = await configureAdminCredentials({
      username: normalizedUsername,
      password,
    });

    setSubmitting(false);

    if (!result.ok) {
      setNotice({ tone: 'error', message: result.message });
      return;
    }

    setPassword('');
    setConfirmPassword('');

    if (isSetup) {
      router.replace(result.session ? '/admin-dashboard' : '/admin-login');
      return;
    }

    setUsername(result.username);
    setSuccessMessage(`Admin credentials updated for "${result.username}".`);
  };

  return (
    <AuthScreen>
      <AuthHeading
        title={isSetup ? 'Set Up Admin Credentials' : 'Admin Credentials'}
        subtitle={
          isSetup
            ? 'Create the single admin username and password used to manage resident bookings.'
            : 'Update the admin username and password used to sign in to the Admin Portal.'
        }
      />

      <View style={styles.form}>
        {isSetup ? (
          <AuthNotice
            tone="info"
            message="This is the first-time admin setup. The credentials you save here will be required at the Admin Portal login."
          />
        ) : null}

        <FormField
          label="Admin Username"
          icon="person"
          value={username}
          onChangeText={setUsername}
          placeholder="e.g. panchayat.admin"
          helperText="3–32 characters: lowercase letters, numbers, dots, underscores, or hyphens."
          maxLength={32}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          textContentType="username"
          editable={!submitting}
        />

        <FormField
          label={isSetup ? 'Password' : 'New Password'}
          icon="lock"
          value={password}
          onChangeText={setPassword}
          placeholder={isSetup ? 'Create an admin password' : 'Enter a new admin password'}
          helperText="Use 6–72 characters."
          maxLength={72}
          secureTextEntry
          togglePassword
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          editable={!submitting}
        />

        <FormField
          label={isSetup ? 'Confirm Password' : 'Confirm New Password'}
          icon="lock"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Re-enter the admin password"
          maxLength={72}
          secureTextEntry
          togglePassword
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          editable={!submitting}
          onSubmitEditing={() => {
            void handleSubmit();
          }}
        />

        {successMessage ? <AuthNotice tone="info" message={successMessage} /> : null}
        {notice ? <AuthNotice tone={notice.tone} message={notice.message} /> : null}

        <AuthSubmitButton
          label={isSetup ? 'Create Admin Credentials' : 'Update Admin Credentials'}
          loading={submitting}
          onPress={() => {
            void handleSubmit();
          }}
        />
      </View>

      <AuthFooter
        prompt={isSetup ? 'Already configured?' : 'Ready to manage bookings?'}
        linkLabel={isSetup ? 'Admin Login' : 'Back to Admin Dashboard'}
        onPress={() => router.replace(isSetup ? '/admin-login' : '/admin-dashboard')}
      />
    </AuthScreen>
  );
}

function LoadingScreen() {
  return (
    <View style={styles.loadingScreen}>
      <ActivityIndicator size="large" color={Colors.primary} />
      <Text style={styles.loadingText}>Checking admin access…</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  form: {
    gap: 16,
  },
});
