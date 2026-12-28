import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';

import { CancelBookingDialog } from '@/components/dashboard/cancel-booking-dialog';
import { DashboardContent } from '@/components/dashboard/dashboard-content';
import {
  DashboardShell,
  type DashboardSection,
} from '@/components/dashboard/dashboard-shell';
import { Colors } from '@/constants/theme';
import { useBreakpoints } from '@/hooks/use-breakpoints';
import { useTodayAvailability } from '@/hooks/use-today-availability';
import { useUserBookings } from '@/hooks/use-user-bookings';
import { cancelBooking, type Booking } from '@/lib/bookings';
import {
  countDayAvailability,
  formatSlotDate,
  getTodayIstDate,
} from '@/lib/ground-availability';
import { useAuth } from '@/providers/auth-provider';

const SECTION_TITLES: Record<
  Exclude<DashboardSection, 'dashboard' | 'book' | 'bookings' | 'profile'>,
  string
> = {
  history: 'Booking History',
};

export default function DashboardScreen() {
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

  return <AuthenticatedDashboard />;
}

function AuthenticatedDashboard() {
  const router = useRouter();
  const { isSm, isMd } = useBreakpoints();
  const { profile, signOut } = useAuth();
  const {
    status: availabilityStatus,
    data: availabilityData,
    retry: retryAvailability,
  } = useTodayAvailability();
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

  const showComingSoon = (title: string) => {
    Alert.alert(title, 'This flow will be added in a future update.');
  };

  const handleNavigate = (section: DashboardSection) => {
    if (section === 'dashboard') {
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

    if (section === 'profile') {
      router.push('/user-profile');
      return;
    }

    showComingSoon(SECTION_TITLES[section]);
  };

  const handleLogout = async () => {
    await signOut();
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

  const counts =
    availabilityStatus === 'ready' ? countDayAvailability(availabilityData.slots) : null;
  const dateLabel = formatSlotDate(availabilityData?.date ?? getTodayIstDate());

  return (
    <>
      <DashboardShell
        profile={profile}
        onHomePress={() => router.push('/')}
        onNavigate={handleNavigate}
        onLogout={handleLogout}>
        <DashboardContent
          isSm={isSm}
          isMd={isMd}
          profile={profile}
          dateLabel={dateLabel}
          availabilityStatus={availabilityStatus}
          openSlotCount={counts?.available ?? null}
          totalSlots={availabilityData?.slots.length ?? 18}
          bookingsStatus={bookingsStatus}
          bookingsMessage={bookingsMessage}
          upcomingBookings={bookingsData?.upcoming ?? []}
          previousBookings={bookingsData?.previous ?? []}
          onBookSlotPress={() => router.push('/select-date-slots')}
          onViewBookingsPress={() => router.push('/my-bookings')}
          onRetryAvailability={retryAvailability}
          onRetryBookings={retryBookings}
          onBookingDetailsPress={() => showComingSoon('Booking Details')}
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
