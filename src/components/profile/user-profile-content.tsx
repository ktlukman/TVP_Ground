import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthNotice, type AuthNoticeTone } from '@/components/auth/auth-notice';
import { FormField } from '@/components/auth/form-field';
import { AppIcon } from '@/components/ui/app-icon';
import { Colors, Radius, Typography } from '@/constants/theme';
import type {
  AccountActionResult,
  ProfileUpdateResult,
  UpdateProfileInput,
  UserProfile,
} from '@/lib/auth';
import { formatMobileNumber, getDisplayName, getInitials } from '@/lib/profile';

const CARD_SHADOW = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 2,
  elevation: 1,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESIDENT_SUBTITLE = 'Thiruvegappura Panchayat Resident';

type Notice = {
  tone: AuthNoticeTone;
  message: string;
};

type UserProfileContentProps = {
  isSm: boolean;
  profile: UserProfile | null;
  onUpdateProfile: (input: UpdateProfileInput) => Promise<ProfileUpdateResult>;
  onChangePassword: (input: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<AccountActionResult>;
  onLogout: () => void | Promise<void>;
};

export function UserProfileContent({
  isSm,
  profile,
  onUpdateProfile,
  onChangePassword,
  onLogout,
}: UserProfileContentProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [editNotice, setEditNotice] = useState<Notice | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordNotice, setPasswordNotice] = useState<Notice | null>(null);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const displayName = getDisplayName(profile);
  const initials = getInitials(displayName);
  const hasMobile = Boolean(profile?.mobile?.trim());
  const mobileLabel = hasMobile ? formatMobileNumber(profile?.mobile ?? '') : 'Not provided';
  const hasEmail = Boolean(profile?.email?.trim());
  const emailLabel = hasEmail ? (profile?.email ?? '') : 'Not provided';

  const handleOpenEdit = () => {
    setFullName(profile?.fullName ?? '');
    setEmail(profile?.email ?? '');
    setEditNotice(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    if (isSavingProfile) {
      return;
    }
    setIsEditing(false);
    setEditNotice(null);
  };

  const handleSaveProfile = async () => {
    if (isSavingProfile) {
      return;
    }

    const normalizedName = fullName.trim().replace(/\s+/g, ' ');
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName || normalizedName.length > 120) {
      setEditNotice({
        tone: 'error',
        message: 'Please enter your full name (up to 120 characters).',
      });
      return;
    }

    if (
      normalizedEmail &&
      (normalizedEmail.length > 254 || !EMAIL_PATTERN.test(normalizedEmail))
    ) {
      setEditNotice({
        tone: 'error',
        message: 'Please enter a valid email address or leave it blank.',
      });
      return;
    }

    setIsSavingProfile(true);
    setEditNotice(null);

    const result = await onUpdateProfile({
      fullName: normalizedName,
      email: normalizedEmail || null,
    });

    setIsSavingProfile(false);

    if (!result.ok) {
      setEditNotice({ tone: 'error', message: result.message });
      return;
    }

    setIsEditing(false);
    setEditNotice({ tone: 'info', message: 'Profile updated successfully.' });
  };

  const handleTogglePassword = () => {
    if (isUpdatingPassword) {
      return;
    }
    setIsChangingPassword((open) => !open);
    setCurrentPassword('');
    setNewPassword('');
    setPasswordNotice(null);
  };

  const handleUpdatePassword = async () => {
    if (isUpdatingPassword) {
      return;
    }

    if (!currentPassword) {
      setPasswordNotice({
        tone: 'error',
        message: 'Please enter your current password.',
      });
      return;
    }

    if (newPassword.length < 6 || newPassword.length > 72) {
      setPasswordNotice({
        tone: 'error',
        message: 'New password must be between 6 and 72 characters.',
      });
      return;
    }

    if (newPassword === currentPassword) {
      setPasswordNotice({
        tone: 'error',
        message: 'New password must be different from your current password.',
      });
      return;
    }

    setIsUpdatingPassword(true);
    setPasswordNotice(null);

    const result = await onChangePassword({ currentPassword, newPassword });

    setIsUpdatingPassword(false);

    if (!result.ok) {
      setPasswordNotice({ tone: 'error', message: result.message });
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setIsChangingPassword(false);
    setPasswordNotice({ tone: 'info', message: 'Password updated successfully.' });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.pageTitle}>User Profile</Text>

      <View style={styles.card}>
        <View style={styles.identityRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.identityCopy}>
            <Text style={styles.identityName}>{displayName}</Text>
            <Text style={styles.identitySubtitle}>{RESIDENT_SUBTITLE}</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Account Details</Text>
          {!isEditing ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit profile"
              onPress={handleOpenEdit}
              style={({ pressed }) => [
                styles.editButton,
                pressed && styles.editButtonPressed,
              ]}>
              <AppIcon name="edit" size={18} color={Colors.onPrimaryContainer} />
              <Text style={styles.editButtonLabel}>Edit Profile</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.detailsList}>
          <DetailRow isSm={isSm} label="Full Name" value={displayName} first />
          <DetailRow
            isSm={isSm}
            label="Mobile Number"
            value={mobileLabel}
            muted={!hasMobile}
            tabular
          />
          <DetailRow
            isSm={isSm}
            label="Email Address"
            value={emailLabel}
            muted={!hasEmail}
          />
        </View>

        {!isEditing && editNotice ? (
          <AuthNotice tone={editNotice.tone} message={editNotice.message} />
        ) : null}

        {isEditing ? (
          <View style={styles.editForm}>
            {editNotice ? <AuthNotice tone={editNotice.tone} message={editNotice.message} /> : null}

            <FormField
              label="Full Name"
              icon="person"
              value={fullName}
              onChangeText={setFullName}
              placeholder="e.g. Arun Menon"
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
              maxLength={120}
              editable={!isSavingProfile}
            />

            <FormField
              label="Email Address"
              icon="mail"
              value={email}
              onChangeText={setEmail}
              placeholder="arun.menon@gmail.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              maxLength={254}
              editable={!isSavingProfile}
            />

            <View style={styles.formActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel editing profile"
                disabled={isSavingProfile}
                onPress={handleCancelEdit}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.buttonPressed,
                  isSavingProfile && styles.buttonDisabled,
                ]}>
                <Text style={styles.secondaryButtonLabel}>Cancel</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Save profile changes"
                accessibilityState={{ disabled: isSavingProfile, busy: isSavingProfile }}
                disabled={isSavingProfile}
                onPress={() => {
                  void handleSaveProfile();
                }}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && !isSavingProfile && styles.primaryButtonPressed,
                  isSavingProfile && styles.buttonDisabled,
                ]}>
                {isSavingProfile ? (
                  <ActivityIndicator size="small" color={Colors.onPrimary} />
                ) : null}
                <Text style={styles.primaryButtonLabel}>Save Changes</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Security &amp; Session</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Change password"
          accessibilityState={{ expanded: isChangingPassword }}
          onPress={handleTogglePassword}
          style={({ pressed }) => [
            styles.passwordToggle,
            pressed && styles.passwordTogglePressed,
          ]}>
          <View style={styles.passwordToggleCopy}>
            <AppIcon name="lock" size={20} color={Colors.primary} />
            <Text style={styles.passwordToggleLabel}>Change Password</Text>
          </View>
          <AppIcon name="chevronRight" size={20} color={Colors.onSurfaceVariant} />
        </Pressable>

        {isChangingPassword ? (
          <View style={styles.passwordForm}>
            <FormField
              label="Current Password"
              icon="lock"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder="Enter current password"
              secureTextEntry
              togglePassword
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              textContentType="password"
              editable={!isUpdatingPassword}
            />

            <FormField
              label="New Password"
              icon="lockReset"
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="Minimum 6 characters"
              helperText="Use 6 to 72 characters"
              secureTextEntry
              togglePassword
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              editable={!isUpdatingPassword}
            />

            <View style={styles.formActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Update password"
                accessibilityState={{ disabled: isUpdatingPassword, busy: isUpdatingPassword }}
                disabled={isUpdatingPassword}
                onPress={() => {
                  void handleUpdatePassword();
                }}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && !isUpdatingPassword && styles.primaryButtonPressed,
                  isUpdatingPassword && styles.buttonDisabled,
                ]}>
                {isUpdatingPassword ? (
                  <ActivityIndicator size="small" color={Colors.onPrimary} />
                ) : null}
                <Text style={styles.primaryButtonLabel}>Update Password</Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        {passwordNotice ? (
          <AuthNotice tone={passwordNotice.tone} message={passwordNotice.message} />
        ) : null}

        <View style={styles.logoutSection}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Logout"
            onPress={() => {
              void onLogout();
            }}
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && styles.logoutButtonPressed,
            ]}>
            <AppIcon name="logout" size={20} color={Colors.onErrorContainer} />
            <Text style={styles.logoutButtonLabel}>Logout</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function DetailRow({
  isSm,
  label,
  value,
  first = false,
  tabular = false,
  muted = false,
}: {
  isSm: boolean;
  label: string;
  value: string;
  first?: boolean;
  tabular?: boolean;
  muted?: boolean;
}) {
  return (
    <View
      style={[
        styles.detailRow,
        !first && styles.detailRowDivider,
        isSm && styles.detailRowWide,
      ]}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text
        style={[
          styles.detailValue,
          isSm && styles.detailValueWide,
          tabular && styles.tabularNums,
          muted && styles.detailValueMuted,
        ]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 768,
    alignSelf: 'center',
    gap: 24,
  },
  pageTitle: {
    ...Typography.headlineMd,
    color: Colors.onSurface,
  },
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.xl,
    padding: 24,
    gap: 16,
    ...CARD_SHADOW,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: {
    ...Typography.headlineSm,
    color: Colors.onPrimary,
  },
  identityCopy: {
    flexShrink: 1,
    minWidth: 0,
    gap: 2,
  },
  identityName: {
    ...Typography.titleLg,
    color: Colors.onSurface,
  },
  identitySubtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  cardTitle: {
    ...Typography.titleMd,
    color: Colors.onSurface,
  },
  editButton: {
    minHeight: 40,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  editButtonPressed: {
    backgroundColor: Colors.surfaceContainerHigh,
  },
  editButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onPrimaryContainer,
  },
  detailsList: {
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
  },
  detailRow: {
    paddingVertical: 14,
    gap: 4,
  },
  detailRowWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  detailRowDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
  },
  detailLabel: {
    ...Typography.labelMd,
    color: Colors.onSurfaceVariant,
  },
  detailValue: {
    ...Typography.bodyLg,
    color: Colors.onSurface,
    flexShrink: 1,
  },
  detailValueWide: {
    textAlign: 'right',
  },
  detailValueMuted: {
    color: Colors.onSurfaceVariant,
  },
  tabularNums: {
    fontVariant: ['tabular-nums'],
  },
  editForm: {
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
    paddingTop: 16,
    gap: 12,
  },
  passwordForm: {
    padding: 16,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    gap: 12,
  },
  formActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    paddingTop: 2,
  },
  secondaryButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  primaryButton: {
    minHeight: 44,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButtonPressed: {
    backgroundColor: Colors.secondary,
  },
  primaryButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  passwordToggle: {
    width: '100%',
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  passwordTogglePressed: {
    backgroundColor: Colors.surfaceContainerHigh,
  },
  passwordToggleCopy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexShrink: 1,
    minWidth: 0,
  },
  passwordToggleLabel: {
    ...Typography.labelLg,
    color: Colors.onSurface,
  },
  logoutSection: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
  },
  logoutButton: {
    width: '100%',
    minHeight: 48,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: Radius.full,
    backgroundColor: Colors.errorContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutButtonPressed: {
    opacity: 0.9,
  },
  logoutButtonLabel: {
    ...Typography.labelLg,
    color: Colors.onErrorContainer,
  },
});
