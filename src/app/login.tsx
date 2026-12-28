import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthFooter } from '@/components/auth/auth-footer';
import { AuthHeading } from '@/components/auth/auth-heading';
import { AuthNotice, type AuthNoticeTone } from '@/components/auth/auth-notice';
import { AuthScreen } from '@/components/auth/auth-screen';
import { AuthSubmitButton } from '@/components/auth/auth-submit-button';
import { Checkbox } from '@/components/auth/checkbox';
import { FormField } from '@/components/auth/form-field';
import { AppIcon } from '@/components/ui/app-icon';
import { Colors, Typography } from '@/constants/theme';
import { loginAccount } from '@/lib/auth';

type Notice = {
  tone: AuthNoticeTone;
  message: string;
};

export default function LoginScreen() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async () => {
    if (submitting) {
      return;
    }

    if (!identifier.trim() || !password) {
      setNotice({
        tone: 'error',
        message: 'Please enter your mobile number/email and password.',
      });
      return;
    }

    setNotice(null);
    setSubmitting(true);

    const result = await loginAccount({
      identifier: identifier.trim(),
      password,
      rememberMe,
    });

    setSubmitting(false);

    if (!result.ok) {
      setNotice({ tone: 'error', message: result.message });
      return;
    }

    router.replace('/dashboard');
  };

  const handleForgotPassword = () => {
    setNotice({
      tone: 'info',
      message: 'Password reset OTP can be requested via Panchayat Office (+91 466 226 4120).',
    });
  };

  return (
    <AuthScreen>
      <AuthHeading
        title="Welcome Back"
        subtitle="Log in with your mobile number or email to book a ground slot."
      />

      <View style={styles.form}>
        <FormField
          label="Mobile Number or Email"
          icon="person"
          value={identifier}
          onChangeText={setIdentifier}
          placeholder="98470 54321 or name@email.com"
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
          placeholder="Enter your password"
          secureTextEntry
          togglePassword
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="done"
          editable={!submitting}
          onSubmitEditing={handleLogin}
        />

        <View style={styles.optionsRow}>
          <Checkbox
            checked={rememberMe}
            onCheckedChange={setRememberMe}
            disabled={submitting}>
            <Text style={styles.rememberLabel}>Remember Me</Text>
          </Checkbox>

          <Pressable
            accessibilityRole="button"
            disabled={submitting}
            hitSlop={8}
            onPress={handleForgotPassword}>
            <Text style={styles.forgotLabel}>Forgot Password?</Text>
          </Pressable>
        </View>

        {notice ? <AuthNotice tone={notice.tone} message={notice.message} /> : null}

        <AuthSubmitButton label="Login" loading={submitting} onPress={handleLogin} />
      </View>

      <View style={styles.footerArea}>
        <AuthFooter
          prompt="New to Thiruvegappura Ground?"
          linkLabel="Create a new account"
          onPress={() => router.replace('/register')}
        />

        <Pressable
          accessibilityRole="link"
          disabled={submitting}
          hitSlop={8}
          onPress={() => router.push('/admin-login')}
          style={({ pressed }) => [
            styles.adminLink,
            pressed && styles.adminLinkPressed,
          ]}>
          <AppIcon name="adminPanelSettings" size={16} color={Colors.primary} />
          <Text style={styles.adminLinkLabel}>Admin Portal Login</Text>
        </Pressable>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 16,
  },
  footerArea: {
    gap: 16,
  },
  adminLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    gap: 6,
    paddingVertical: 4,
  },
  adminLinkPressed: {
    opacity: 0.7,
  },
  adminLinkLabel: {
    ...Typography.labelMd,
    color: Colors.primary,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 4,
  },
  rememberLabel: {
    ...Typography.bodyMd,
    color: Colors.onSurface,
  },
  forgotLabel: {
    ...Typography.labelMd,
    color: Colors.primary,
  },
});
