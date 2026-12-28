import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';

import { MyBookingsContent } from '@/components/booking/my-bookings-content';
import { CancelBookingDialog } from '@/components/dashboard/cancel-booking-dialog';
import {
  DashboardShell,
  type DashboardSection,
} from '@/components/dashboard/dashboard-shell';
import { Colors } from '@/constants/theme';
import { useBreakpoints } from '@/hooks/use-breakpoints';
import { useUserBookings } from '@/hooks/use-user-bookings';
import { cancelBooking, type Booking } from '@/lib/bookings';
import { useAuth } from '@/providers/auth-provider';

const SECTION_TITLES: Record<
  Exclude<DashboardSection, 'dashboard' | 'book' | 'bookings' | 'profile'>,
  string
> = {
  history: 'Booking History',
};

export default function MyBookingsScreen() {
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

  return <AuthenticatedMyBookings />;
}

function AuthenticatedMyBookings() {
  const router = useRouter();
  const { isSm, isMd } = useBreakpoints();
  const { profile, signOut } = useAuth();
  const {
    status: bookingsStatus,
    data: bookingsData,
    message: bookingsMessage,
    retry: retryBookings,
    refresh: refreshBookings,
  } = useUserBookings();

  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const handleNavigate = (section: DashboardSection) => {
    if (section === 'bookings') {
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

    if (section === 'profile') {
      router.push('/user-profile');
      return;
    }

    Alert.alert(SECTION_TITLES[section], 'This flow will be added in a future update.');
  };

  const handleBookSlotPress = () => {
    router.push('/select-date-slots');
  };

  const handleOpenCancelDialog = (booking: Booking) => {
    setCancelError(null);
    setCancelTarget(booking);
  };

  const handleDismissCancelDialog = () => {
    if (isCancelling) {
      return;
    }
    setCancelTarget(null);
    setCancelError(null);
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget || isCancelling) {
      return;
    }

    setIsCancelling(true);
    setCancelError(null);

    const result = await cancelBooking(cancelTarget.id);

    setIsCancelling(false);

    if (!result.ok) {
      setCancelError(result.message);
      return;
    }

    setCancelTarget(null);
    refreshBookings();
  };

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <>
      <DashboardShell
        profile={profile}
        activeSection="bookings"
        title="My Bookings"
        headerIcon="eventNote"
        headerAction={{
          label: 'New',
          icon: 'add',
          accessibilityLabel: 'Book a new slot',
          onPress: handleBookSlotPress,
        }}
        onHomePress={() => router.push('/')}
        onNavigate={handleNavigate}
        onLogout={handleLogout}>
        <MyBookingsContent
          isSm={isSm}
          isMd={isMd}
          bookingsStatus={bookingsStatus}
          bookingsMessage={bookingsMessage}
          upcomingBookings={bookingsData?.upcoming ?? []}
          previousBookings={bookingsData?.previous ?? []}
          onBookSlotPress={handleBookSlotPress}
          onRetryBookings={retryBookings}
          onCancelBookingPress={handleOpenCancelDialog}
        />
      </DashboardShell>

      <CancelBookingDialog
        booking={cancelTarget}
        errorMessage={cancelError}
        isSubmitting={isCancelling}
        onDismiss={handleDismissCancelDialog}
        onConfirm={() => {
          void handleConfirmCancel();
        }}
      />
    </>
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
