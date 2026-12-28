import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';

import { BookingSummaryBar } from '@/components/booking/booking-summary-bar';
import { SelectDateSlotsContent } from '@/components/booking/select-date-slots-content';
import {
  DashboardShell,
  type DashboardSection,
} from '@/components/dashboard/dashboard-shell';
import { Colors } from '@/constants/theme';
import { useBreakpoints } from '@/hooks/use-breakpoints';
import { useDayAvailability } from '@/hooks/use-day-availability';
import { getTodayIstDate } from '@/lib/ground-availability';
import { useAuth } from '@/providers/auth-provider';

const SECTION_TITLES: Record<
  Exclude<DashboardSection, 'dashboard' | 'book' | 'bookings' | 'profile'>,
  string
> = {
  history: 'Booking History',
};

export default function SelectDateSlotsScreen() {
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

  return <AuthenticatedSelectDateSlots />;
}

function AuthenticatedSelectDateSlots() {
  const router = useRouter();
  const { isSm, isLg } = useBreakpoints();
  const { profile, signOut } = useAuth();
  const [today] = useState(getTodayIstDate);
  const [selectedDate, setSelectedDate] = useState(today);
  const [selection, setSelection] = useState<{
    date: string;
    startHour: number;
  } | null>(null);
  const {
    status,
    data,
    message,
    retry,
  } = useDayAvailability(selectedDate);

  const slots = status === 'ready' && data ? data.slots : [];
  const firstAvailableSlot = slots.find((slot) => slot.status === 'available') ?? null;
  const selectedHour =
    selection &&
    selection.date === selectedDate &&
    slots.some(
      (slot) => slot.startHour === selection.startHour && slot.status === 'available'
    )
      ? selection.startHour
      : (firstAvailableSlot?.startHour ?? null);
  const selectedSlot =
    selectedHour !== null
      ? (slots.find((slot) => slot.startHour === selectedHour) ?? null)
      : null;

  const showComingSoon = (title: string) => {
    Alert.alert(title, 'This flow will be added in a future update.');
  };

  const handleNavigate = (section: DashboardSection) => {
    if (section === 'book') {
      return;
    }

    if (section === 'dashboard') {
      router.replace('/dashboard');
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

  const handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/dashboard');
  };

  const handleSelectDate = (date: string) => {
    if (date === selectedDate) {
      return;
    }

    setSelection(null);
    setSelectedDate(date);
  };

  const handleSelectSlot = (startHour: number) => {
    setSelection({ date: selectedDate, startHour });
  };

  const handleContinuePress = () => {
    if (!selectedSlot) {
      return;
    }

    router.push({
      pathname: '/booking-confirmation',
      params: { date: selectedDate, hour: String(selectedSlot.startHour) },
    });
  };

  const handleLogout = async () => {
    await signOut();
  };

  const hasAvailableSlots = slots.some((slot) => slot.status === 'available');
  const summaryEmptyText =
    status === 'loading'
      ? 'Checking availability…'
      : status === 'error'
        ? 'Availability unavailable'
        : hasAvailableSlots
          ? 'Select an available slot'
          : 'No slots available for this date';

  return (
    <DashboardShell
      profile={profile}
      activeSection="book"
      title="Select Date & Slot"
      onBackPress={handleBackPress}
      headerBadge="1 Hr / Slot"
      onHomePress={() => router.push('/')}
      onNavigate={handleNavigate}
      onLogout={handleLogout}
      bottomBar={
        <BookingSummaryBar
          selectedDate={selectedDate}
          startHour={selectedSlot?.startHour ?? null}
          emptyText={summaryEmptyText}
          isLg={isLg}
          onContinuePress={handleContinuePress}
        />
      }>
      <SelectDateSlotsContent
        isSm={isSm}
        isLg={isLg}
        selectedDate={selectedDate}
        today={today}
        availabilityStatus={status}
        availabilityData={data}
        availabilityMessage={message}
        selectedHour={selectedSlot?.startHour ?? null}
        onSelectDate={handleSelectDate}
        onSelectSlot={handleSelectSlot}
        onRetry={retry}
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
