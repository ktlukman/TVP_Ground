import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AuthFooter } from '@/components/auth/auth-footer';
import { AuthHeading } from '@/components/auth/auth-heading';
import { AuthNotice, type AuthNoticeTone } from '@/components/auth/auth-notice';
import { AuthScreen } from '@/components/auth/auth-screen';
import { AuthSubmitButton } from '@/components/auth/auth-submit-button';
import { Checkbox } from '@/components/auth/checkbox';
import { FormField } from '@/components/auth/form-field';
import { Colors, Fonts, Typography } from '@/constants/theme';
import { registerAccount } from '@/lib/auth';

type Notice = {
  tone: AuthNoticeTone;
  message: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeMobileDigits(value: string) {
  const digits = value.replace(/\D/g, '');

  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }

  return digits;
}

export default function RegisterScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async () => {
    if (submitting) {
      return;
    }

    const mobileDigits = normalizeMobileDigits(mobile);

    if (!fullName.trim() || !/^[6-9]\d{9}$/.test(mobileDigits)) {
      setNotice({
        tone: 'error',
        message: 'Please enter your full name and a valid 10-digit mobile number.',
      });
      return;
    }

    if (email.trim() && !EMAIL_PATTERN.test(email.trim())) {
      setNotice({
        tone: 'error',
        message: 'Please enter a valid email address or leave it blank.',
      });
      return;
    }

    if (password.length < 6 || password.length > 72 || password !== confirmPassword) {
      setNotice({
        tone: 'error',
        message: 'Passwords must be at least 6 characters and match.',
      });
      return;
    }

    if (!acceptedTerms) {
      setNotice({
        tone: 'error',
        message: 'Please accept the terms and conditions to register.',
      });
      return;
    }

    setNotice(null);
    setSubmitting(true);

    const result = await registerAccount({
      fullName: fullName.trim(),
      mobile: mobileDigits,
      email: email.trim(),
      password,
      acceptedTerms,
    });

    setSubmitting(false);

    if (!result.ok) {
      setNotice({ tone: 'error', message: result.message });
      return;
    }

    setNotice({
      tone: 'info',
      message: result.session
        ? 'Registration successful! Welcome to Thiruvegappura Ground Booking.'
        : 'Registration successful! You can now log in with your mobile number.',
    });
  };

  return (
    <AuthScreen>
      <AuthHeading
        title="Create Your Account"
        subtitle="Register once to book football & cricket ground slots online."
      />

      <View style={styles.form}>
        <FormField
          label="Full Name"
          icon="person"
          value={fullName}
          onChangeText={setFullName}
          placeholder="e.g. Arun Menon"
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          editable={!submitting}
        />

        <FormField
          label="Mobile Number"
          icon="call"
          value={mobile}
          onChangeText={setMobile}
          placeholder="10-digit mobile number"
          helperText="Used for booking updates and login"
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          editable={!submitting}
        />

        <FormField
          label="Email Address (Optional)"
          icon="mail"
          value={email}
          onChangeText={setEmail}
          placeholder="arun.menon@gmail.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          editable={!submitting}
        />

        <FormField
          label="Password"
          icon="lock"
          value={password}
          onChangeText={setPassword}
          placeholder="Minimum 6 characters"
          secureTextEntry
          togglePassword
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          editable={!submitting}
        />

        <FormField
          label="Confirm Password"
          icon="lockReset"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Re-enter your password"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="done"
          editable={!submitting}
          onSubmitEditing={handleRegister}
        />

        <Checkbox
          checked={acceptedTerms}
          onCheckedChange={setAcceptedTerms}
          disabled={submitting}
          align="flex-start"
          gap={12}
          style={styles.termsRow}>
          <Text style={styles.termsText}>
            I accept the <Text style={styles.termsBrand}>Thiruvegappura Panchayat Ground</Text>{' '}
            booking &amp; 12-hour cancellation terms.
          </Text>
        </Checkbox>

        {notice ? <AuthNotice tone={notice.tone} message={notice.message} /> : null}

        <AuthSubmitButton label="Register" loading={submitting} onPress={handleRegister} />
      </View>

      <AuthFooter
        prompt="Already have an account?"
        linkLabel="Login"
        onPress={() => router.replace('/login')}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 16,
  },
  termsRow: {
    paddingVertical: 4,
  },
  termsText: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  termsBrand: {
    fontFamily: Fonts.label,
    color: Colors.primary,
  },
});
