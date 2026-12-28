import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';

import {
  DashboardShell,
  type DashboardSection,
} from '@/components/dashboard/dashboard-shell';
import { UserProfileContent } from '@/components/profile/user-profile-content';
import { Colors } from '@/constants/theme';
import { useBreakpoints } from '@/hooks/use-breakpoints';
import { useAuth } from '@/providers/auth-provider';

export default function UserProfileScreen() {
  const router = useRouter();
  const { session, isInitializing } = useAuth();

  useEffect(() => {
    if (!isInitializing && !session) {
      router.replace('/login');
    }
  }, [isInitializing, session, router]);

  if (isInitializing || !session) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return <AuthenticatedUserProfile />;
}

function AuthenticatedUserProfile() {
  const router = useRouter();
  const { isSm } = useBreakpoints();
  const { profile, signOut, updateProfile, changePassword } = useAuth();

  const handleNavigate = (section: DashboardSection) => {
    if (section === 'profile') {
      return;
    }

    if (section === 'dashboard') {
      router.replace('/dashboard');
      return;
    }

    if (section === 'book') {
      router.push('/select-date-slots');
      return;
    }

    if (section === 'bookings') {
      router.push('/my-bookings');
      return;
    }

    Alert.alert('Booking History', 'This flow will be added in a future update.');
  };

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <DashboardShell
      profile={profile}
      activeSection="profile"
      title="User Profile"
      headerIcon="person"
      onHomePress={() => router.push('/')}
      onNavigate={handleNavigate}
      onLogout={handleLogout}>
      <UserProfileContent
        isSm={isSm}
        profile={profile}
        onUpdateProfile={updateProfile}
        onChangePassword={changePassword}
        onLogout={handleLogout}
      />
    </DashboardShell>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
