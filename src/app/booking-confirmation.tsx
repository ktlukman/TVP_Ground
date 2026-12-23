import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';

import { BookingConfirmationContent } from '@/components/booking/booking-confirmation-content';
import { Colors } from '@/constants/theme';
import { useBreakpoints } from '@/hooks/use-breakpoints';
import { createGroundBooking, type Booking } from '@/lib/bookings';
import { getDisplayName } from '@/lib/profile';
import { useAuth } from '@/providers/auth-provider';

type SlotSelection = {
  slotDate: string;
  startHour: number;
};

function parseSlotSelection(
  dateParam: string | string[] | undefined,
  hourParam: string | string[] | undefined
): SlotSelection | null {
  const date = Array.isArray(dateParam) ? dateParam[0] : dateParam;
  const hourValue = Array.isArray(hourParam) ? hourParam[0] : hourParam;

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return null;
  }

  const [year, month, day] = date.split('-').map(Number);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));
  if (parsedDate.toISOString().slice(0, 10) !== date) {
    return null;
  }

  if (!hourValue || !/^\d{1,2}$/.test(hourValue)) {
    return null;
  }

  const startHour = Number(hourValue);
  if (!Number.isInteger(startHour) || startHour < 6 || startHour > 23) {
    return null;
  }

  return { slotDate: date, startHour };
}

export default function BookingConfirmationScreen() {
  const router = useRouter();
  const { session, isInitializing } = useAuth();
  const params = useLocalSearchParams<{
    date?: string | string[];
    hour?: string | string[];
  }>();
  const selection = parseSlotSelection(params.date, params.hour);
  const slotDate = selection?.slotDate ?? null;
  const startHour = selection?.startHour ?? null;

  useEffect(() => {
    if (isInitializing) {
      return;
    }

    if (!session) {
      router.replace('/login');
      return;
    }

    if (slotDate === null || startHour === null) {
      router.replace('/select-date-slots');
    }
  }, [isInitializing, session, slotDate, startHour, router]);

  if (isInitializing || !session || selection === null) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <AuthenticatedBookingConfirmation
      slotDate={selection.slotDate}
      startHour={selection.startHour}
    />
  );
}

function AuthenticatedBookingConfirmation({
  slotDate,
  startHour,
}: SlotSelection) {
  const router = useRouter();
  const { isSm } = useBreakpoints();
  const { profile } = useAuth();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace('/select-date-slots');
  };

  const handleConfirmPress = async () => {
    if (isSubmitting || booking) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const result = await createGroundBooking(slotDate, startHour);

    setIsSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.message);
      return;
    }

    setBooking(result.booking);
  };

  const handleViewBookingsPress = () => {
    Alert.alert('My Bookings', 'This flow will be added in a future update.');
  };

  const handleDashboardPress = () => {
    router.replace('/dashboard');
  };

  return (
    <BookingConfirmationContent
      displayName={getDisplayName(profile)}
      slotDate={slotDate}
      startHour={startHour}
      booking={booking}
      errorMessage={errorMessage}
      isSm={isSm}
      isSubmitting={isSubmitting}
      onBackPress={handleBackPress}
      onConfirmPress={() => {
        void handleConfirmPress();
      }}
      onDashboardPress={handleDashboardPress}
      onViewBookingsPress={handleViewBookingsPress}
    />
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
