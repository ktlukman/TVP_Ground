import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthFooter } from '@/components/auth/auth-footer';
import { AuthHeading } from '@/components/auth/auth-heading';
import { AuthNotice, type AuthNoticeTone } from '@/components/auth/auth-notice';
import { AuthScreen } from '@/components/auth/auth-screen';
import { AuthSubmitButton } from '@/components/auth/auth-submit-button';
import { FormField } from '@/components/auth/form-field';
import { AppIcon } from '@/components/ui/app-icon';
import { Colors, Typography } from '@/constants/theme';
import { useAdminSetupStatus } from '@/hooks/use-admin-setup-status';
import { fetchIsAdmin, loginAdmin } from '@/lib/admin';
import { useAuth } from '@/providers/auth-provider';

type Notice = {
  tone: AuthNoticeTone;
  message: string;
};

export default function AdminLoginScreen() {
  const router = useRouter();
  const { session, isInitializing } = useAuth();
  const userId = session?.user.id ?? null;
  const { status: setupStatus, configured: isConfigured } = useAdminSetupStatus();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkedUserId, setCheckedUserId] = useState<string | null>(null);

  useEffect(() => {
    if (isInitializing || !userId || checkedUserId === userId) {
      return;
    }

    let isActive = true;

    void fetchIsAdmin().then((isAdmin) => {
      if (!isActive) {
        return;
      }

      if (isAdmin) {
        router.replace('/admin-dashboard');
        return;
      }

      setCheckedUserId(userId);
      setNotice((current) =>
        current ?? {
          tone: 'info',
          message:
            'You are signed in with a resident account. Signing in as an admin will switch this device to the Admin Portal.',
        }
      );
    });

    return () => {
      isActive = false;
    };
  }, [isInitializing, userId, checkedUserId, router]);

  const handleLogin = async () => {
    if (submitting) {
      return;
    }

    const trimmedUsername = username.trim().toLowerCase();

    if (!trimmedUsername || !password) {
      setNotice({
        tone: 'error',
        message: 'Please enter your admin username and password.',
      });
      return;
    }

    setNotice(null);
    setSubmitting(true);

    const result = await loginAdmin({
      username: trimmedUsername,
      password,
    });

    setSubmitting(false);

    if (!result.ok) {
      setNotice({ tone: 'error', message: result.message });
      return;
    }

    router.replace('/admin-dashboard');
  };

  if (isInitializing || (Boolean(userId) && checkedUserId !== userId)) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const showSetupHint = setupStatus === 'ready' && isConfigured === false;

  return (
    <AuthScreen>
      <AuthHeading
        title="Admin Portal"
        subtitle="Log in with the admin username and password configured for Thiruvegappura Panchayat Ground."
      />

      <View style={styles.form}>
        {showSetupHint ? (
          <AuthNotice
            tone="info"
            message="No admin credentials are set up yet. Use Configure Admin Credentials below to create the first admin login."
          />
        ) : null}

        <FormField
          label="Admin Username"
          icon="person"
          value={username}
          onChangeText={setUsername}
          placeholder="e.g. panchayat.admin"
          maxLength={32}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          textContentType="username"
          editable={!submitting}
        />

        <FormField
          label="Password"
          icon="lock"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your admin password"
          secureTextEntry
          togglePassword
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="done"
          editable={!submitting}
          onSubmitEditing={() => {
            void handleLogin();
          }}
        />

        {notice ? <AuthNotice tone={notice.tone} message={notice.message} /> : null}

        <AuthSubmitButton
          label="Sign In to Admin Portal"
          loading={submitting}
          onPress={() => {
            void handleLogin();
          }}
        />
      </View>

      <View style={styles.footerArea}>
        <AuthFooter
          prompt="Need to set or update admin credentials?"
          linkLabel="Configure Admin Credentials"
          onPress={() => router.push('/admin-credentials')}
        />

        <View style={styles.secondaryLinks}>
          <Pressable
            accessibilityRole="link"
            disabled={submitting}
            hitSlop={8}
            onPress={() => router.replace('/login')}
            style={({ pressed }) => [
              styles.secondaryLink,
              pressed && styles.secondaryLinkPressed,
            ]}>
            <AppIcon name="arrowBack" size={16} color={Colors.primary} />
            <Text style={styles.secondaryLinkLabel}>Resident Login</Text>
          </Pressable>

          <Pressable
            accessibilityRole="link"
            disabled={submitting}
            hitSlop={8}
            onPress={() => router.replace('/')}
            style={({ pressed }) => [
              styles.secondaryLink,
              pressed && styles.secondaryLinkPressed,
            ]}>
            <AppIcon name="stadium" size={16} color={Colors.primary} />
            <Text style={styles.secondaryLinkLabel}>Home</Text>
          </Pressable>
        </View>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    gap: 16,
  },
  footerArea: {
    gap: 16,
  },
  secondaryLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 20,
  },
  secondaryLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  secondaryLinkPressed: {
    opacity: 0.7,
  },
  secondaryLinkLabel: {
    ...Typography.labelMd,
    color: Colors.primary,
  },
});
