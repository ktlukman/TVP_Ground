import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { StatusPill, type PillTone } from '@/components/ui/status-pill';
import { Colors, Radius, Typography } from '@/constants/theme';
import {
  GROUND_NAME,
  canCancelBooking,
  formatBookingDuration,
  formatBookingTimeRange,
  type Booking,
  type BookingStatus,
} from '@/lib/bookings';
import { formatSlotDate } from '@/lib/ground-availability';

const CARD_SHADOW = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 2,
  elevation: 1,
} as const;

type BookingFilter = 'all' | 'upcoming' | 'completed' | 'cancelled';

const FILTERS: readonly { value: BookingFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_PRESENTATION: Record<
  BookingStatus,
  { label: string; tone: PillTone; showDot: boolean }
> = {
  upcoming: { label: 'Upcoming', tone: 'upcoming', showDot: true },
  completed: { label: 'Completed', tone: 'completed', showDot: false },
  cancelled: { label: 'Cancelled', tone: 'cancelled', showDot: false },
};

type MyBookingsContentProps = {
  isSm: boolean;
  isMd: boolean;
  bookingsStatus: 'loading' | 'error' | 'ready';
  bookingsMessage: string | null;
  upcomingBookings: Booking[];
  previousBookings: Booking[];
  onBookSlotPress: () => void;
  onRetryBookings: () => void;
  onCancelBookingPress: (booking: Booking) => void;
};

export function MyBookingsContent({
  isSm,
  isMd,
  bookingsStatus,
  bookingsMessage,
  upcomingBookings,
  previousBookings,
  onBookSlotPress,
  onRetryBookings,
  onCancelBookingPress,
}: MyBookingsContentProps) {
  const [filter, setFilter] = useState<BookingFilter>('all');

  const completedBookings = previousBookings.filter(
    (booking) => booking.status === 'completed'
  );
  const cancelledBookings = previousBookings.filter(
    (booking) => booking.status === 'cancelled'
  );
  const allBookings = [...upcomingBookings, ...previousBookings];

  const counts: Record<BookingFilter, number> = {
    all: allBookings.length,
    upcoming: upcomingBookings.length,
    completed: completedBookings.length,
    cancelled: cancelledBookings.length,
  };

  const filteredBookings =
    filter === 'upcoming'
      ? upcomingBookings
      : filter === 'completed'
        ? completedBookings
        : filter === 'cancelled'
          ? cancelledBookings
          : allBookings;

  return (
    <>
      <View
        style={[
          styles.headerRow,
          {
            flexDirection: isSm ? 'row' : 'column',
            alignItems: isSm ? 'center' : 'flex-start',
          },
        ]}>
        <View style={styles.headingCopy}>
          <Text style={styles.pageTitle}>My Bookings</Text>
          <Text style={styles.pageSubtitle}>
            View your upcoming, completed, and cancelled ground reservations.
          </Text>
        </View>

        {isSm ? (
          <Pressable
            accessibilityRole="button"
            onPress={onBookSlotPress}
            style={({ pressed }) => [
              styles.bookButton,
              pressed && styles.bookButtonPressed,
            ]}>
            <AppIcon name="calendarAddOn" size={20} color={Colors.onPrimary} />
            <Text style={styles.bookButtonLabel}>Book a Slot</Text>
          </Pressable>
        ) : null}
      </View>

      {bookingsStatus === 'loading' ? (
        <StateCard loading message="Loading your bookings…" />
      ) : bookingsStatus === 'error' ? (
        <StateCard
          message={bookingsMessage ?? 'Unable to load your bookings. Please try again.'}
          onRetry={onRetryBookings}
        />
      ) : (
        <>
          <View
            style={styles.filterRow}
            accessibilityLabel="Filter bookings by status">
            {FILTERS.map(({ value, label }) => {
              const isActive = filter === value;
              const count = counts[value];

              return (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityLabel={`${label}, ${count} ${count === 1 ? 'booking' : 'bookings'}`}
                  accessibilityState={{ selected: isActive }}
                  onPress={() => setFilter(value)}
                  style={({ pressed }) => [
                    styles.filterPill,
                    isActive ? styles.filterPillActive : styles.filterPillInactive,
                    pressed &&
                      (isActive
                        ? styles.filterPillActivePressed
                        : styles.filterPillInactivePressed),
                  ]}>
                  <Text
                    style={[
                      styles.filterPillLabel,
                      isActive
                        ? styles.filterPillLabelActive
                        : styles.filterPillLabelInactive,
                    ]}>
                    {`${label} (${count})`}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {filteredBookings.length === 0 ? (
            <EmptyState onBookSlotPress={onBookSlotPress} />
          ) : (
            <BookingGrid
              bookings={filteredBookings}
              isMd={isMd}
              onCancelBookingPress={onCancelBookingPress}
            />
          )}
        </>
      )}
    </>
  );
}

function BookingGrid({
  bookings,
  isMd,
  onCancelBookingPress,
}: {
  bookings: Booking[];
  isMd: boolean;
  onCancelBookingPress: (booking: Booking) => void;
}) {
  if (!isMd) {
    return (
      <View style={styles.bookingGrid}>
        {bookings.map((booking) => (
          <BookingCard
            key={booking.id}
            booking={booking}
            isWide={false}
            onCancelBookingPress={onCancelBookingPress}
          />
        ))}
      </View>
    );
  }

  const rows: Booking[][] = [];
  for (let index = 0; index < bookings.length; index += 2) {
    rows.push(bookings.slice(index, index + 2));
  }

  return (
    <View style={styles.bookingGrid}>
      {rows.map((row) => (
        <View key={row.map((booking) => booking.id).join('|')} style={styles.bookingRow}>
          {row.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              isWide
              onCancelBookingPress={onCancelBookingPress}
            />
          ))}
          {row.length === 1 ? <View style={styles.bookingRowSpacer} /> : null}
        </View>
      ))}
    </View>
  );
}

function BookingCard({
  booking,
  isWide,
  onCancelBookingPress,
}: {
  booking: Booking;
  isWide: boolean;
  onCancelBookingPress: (booking: Booking) => void;
}) {
  const isUpcoming = booking.status === 'upcoming';
  const cancellable = isUpcoming && canCancelBooking(booking);
  const status = STATUS_PRESENTATION[booking.status];

  return (
    <View style={[styles.bookingCard, isWide && styles.bookingCardWide]}>
      <View style={styles.bookingCardBody}>
        <View style={styles.bookingCardHeader}>
          <View style={styles.bookingCardHeaderCopy}>
            <Text
              style={[
                styles.bookingCode,
                isUpcoming ? styles.bookingCodeActive : styles.bookingCodeMuted,
              ]}>
              {booking.code}
            </Text>
            <Text style={styles.bookingTime}>
              {formatBookingTimeRange(booking.startHour, booking.durationHours)}
            </Text>
          </View>
          <StatusPill
            label={status.label}
            tone={status.tone}
            showDot={status.showDot}
          />
        </View>

        <View style={styles.bookingMeta}>
          <Text style={styles.bookingDate}>
            {`Booking Date: ${formatSlotDate(booking.slotDate)}`}
          </Text>
          <Text style={styles.bookingGround}>
            {`${GROUND_NAME} • ${formatBookingDuration(booking.durationHours)}`}
          </Text>
        </View>
      </View>

      {isUpcoming ? (
        <View
          style={[
            styles.bookingFooter,
            cancellable ? styles.bookingFooterEnd : styles.bookingFooterSpread,
          ]}>
          {!cancellable ? (
            <Text style={styles.windowNotice}>Within 12-hr window</Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              cancellable
                ? `Cancel booking ${booking.code}`
                : `Cancellation closed for booking ${booking.code}`
            }
            accessibilityState={{ disabled: !cancellable }}
            disabled={!cancellable}
            onPress={() => onCancelBookingPress(booking)}
            style={({ pressed }) => [
              styles.cancelBookingButton,
              cancellable
                ? styles.cancelBookingButtonActive
                : styles.cancelBookingButtonWithinWindow,
              pressed && cancellable && styles.buttonPressed,
            ]}>
            <Text
              style={[
                styles.cancelBookingButtonLabel,
                cancellable
                  ? styles.cancelBookingButtonLabelActive
                  : styles.cancelBookingButtonLabelWithinWindow,
              ]}>
              Cancel Booking
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

function EmptyState({ onBookSlotPress }: { onBookSlotPress: () => void }) {
  return (
    <View style={styles.emptyCard}>
      <View style={styles.emptyIconCircle}>
        <AppIcon name="eventBusy" size={24} color={Colors.onPrimaryContainer} />
      </View>
      <Text style={styles.emptyTitle}>No bookings found</Text>
      <Text style={styles.emptyText}>
        You have no bookings in this category yet. Book a 1-hour slot to get started.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onBookSlotPress}
        style={({ pressed }) => [
          styles.emptyButton,
          pressed && styles.bookButtonPressed,
        ]}>
        <Text style={styles.emptyButtonLabel}>Book a Ground Slot</Text>
      </Pressable>
    </View>
  );
}

function StateCard({
  loading = false,
  message,
  onRetry,
}: {
  loading?: boolean;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.stateCard}>
      {loading ? (
        <ActivityIndicator color={Colors.primary} />
      ) : (
        <AppIcon name="error" size={24} color={Colors.error} />
      )}
      <Text style={styles.stateMessage}>{message}</Text>
      {onRetry ? (
        <Pressable
          accessibilityRole="button"
          onPress={onRetry}
          hitSlop={8}
          style={({ pressed }) => [styles.retryButton, pressed && styles.buttonPressed]}>
          <Text style={styles.retryButtonLabel}>Try Again</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    justifyContent: 'space-between',
    gap: 16,
  },
  headingCopy: {
    flexShrink: 1,
    minWidth: 0,
  },
  pageTitle: {
    ...Typography.headlineMd,
    color: Colors.onSurface,
  },
  pageSubtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  bookButton: {
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexShrink: 0,
    ...CARD_SHADOW,
  },
  bookButtonPressed: {
    backgroundColor: Colors.secondary,
  },
  bookButtonLabel: {
    ...Typography.labelLg,
    color: Colors.onPrimary,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  filterPill: {
    minHeight: 40,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterPillInactive: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderColor: Colors.outlineVariant,
  },
  filterPillActivePressed: {
    backgroundColor: Colors.secondary,
    borderColor: Colors.secondary,
  },
  filterPillInactivePressed: {
    backgroundColor: Colors.surfaceContainerLow,
  },
  filterPillLabel: {
    ...Typography.labelMd,
  },
  filterPillLabelActive: {
    color: Colors.onPrimary,
  },
  filterPillLabelInactive: {
    color: Colors.onSurface,
  },
  bookingGrid: {
    gap: 16,
  },
  bookingRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 16,
  },
  bookingRowSpacer: {
    flex: 1,
    minWidth: 0,
  },
  bookingCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    padding: 20,
    justifyContent: 'space-between',
    gap: 16,
    ...CARD_SHADOW,
  },
  bookingCardWide: {
    flex: 1,
    minWidth: 0,
  },
  bookingCardBody: {
    gap: 12,
  },
  bookingCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  bookingCardHeaderCopy: {
    flexShrink: 1,
    minWidth: 0,
  },
  bookingCode: {
    ...Typography.monoMd,
    fontVariant: ['tabular-nums'],
  },
  bookingCodeActive: {
    color: Colors.primary,
  },
  bookingCodeMuted: {
    color: Colors.onSurfaceVariant,
  },
  bookingTime: {
    ...Typography.titleLg,
    color: Colors.onSurface,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  bookingMeta: {
    gap: 4,
  },
  bookingDate: {
    ...Typography.bodyMd,
    color: Colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  bookingGround: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
  },
  bookingFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bookingFooterEnd: {
    justifyContent: 'flex-end',
  },
  bookingFooterSpread: {
    justifyContent: 'space-between',
  },
  windowNotice: {
    ...Typography.labelSm,
    color: Colors.warning,
    flexShrink: 1,
  },
  cancelBookingButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBookingButtonActive: {
    backgroundColor: Colors.errorContainer,
  },
  cancelBookingButtonWithinWindow: {
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  cancelBookingButtonLabel: {
    ...Typography.labelMd,
  },
  cancelBookingButtonLabelActive: {
    color: Colors.onErrorContainer,
  },
  cancelBookingButtonLabelWithinWindow: {
    color: Colors.onSurfaceVariant,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  emptyCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.xl,
    padding: 32,
    alignItems: 'center',
    gap: 12,
    ...CARD_SHADOW,
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    ...Typography.titleLg,
    color: Colors.onSurface,
    textAlign: 'center',
  },
  emptyText: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
    maxWidth: 384,
  },
  emptyButton: {
    minHeight: 48,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  emptyButtonLabel: {
    ...Typography.labelLg,
    color: Colors.onPrimary,
  },
  stateCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    padding: 24,
    minHeight: 140,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    ...CARD_SHADOW,
  },
  stateMessage: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
  },
  retryButton: {
    minHeight: 40,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
  },
});
