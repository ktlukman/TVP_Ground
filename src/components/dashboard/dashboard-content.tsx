import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { StatusPill } from '@/components/ui/status-pill';
import { Colors, Fonts, Radius, Typography } from '@/constants/theme';
import type { UserProfile } from '@/lib/auth';
import {
  GROUND_NAME,
  canCancelBooking,
  formatBookingDateLine,
  formatBookingTimeRange,
  formatNextMatchHint,
  formatPreviousBookingLine,
  type Booking,
} from '@/lib/bookings';
import { getDisplayName } from '@/lib/profile';

const UPCOMING_PREVIEW_LIMIT = 2;
const PREVIOUS_PREVIEW_LIMIT = 2;
const CARD_SHADOW = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 2,
  elevation: 1,
} as const;

type DashboardContentProps = {
  isSm: boolean;
  isMd: boolean;
  profile: UserProfile | null;
  dateLabel: string;
  availabilityStatus: 'loading' | 'error' | 'ready';
  openSlotCount: number | null;
  totalSlots: number;
  bookingsStatus: 'loading' | 'error' | 'ready';
  bookingsMessage: string | null;
  upcomingBookings: Booking[];
  previousBookings: Booking[];
  onBookSlotPress: () => void;
  onViewBookingsPress: () => void;
  onRetryAvailability: () => void;
  onRetryBookings: () => void;
  onBookingDetailsPress: (booking: Booking) => void;
  onCancelBookingPress: (booking: Booking) => void;
};

export function DashboardContent({
  isSm,
  isMd,
  profile,
  dateLabel,
  availabilityStatus,
  openSlotCount,
  totalSlots,
  bookingsStatus,
  bookingsMessage,
  upcomingBookings,
  previousBookings,
  onBookSlotPress,
  onViewBookingsPress,
  onRetryAvailability,
  onRetryBookings,
  onBookingDetailsPress,
  onCancelBookingPress,
}: DashboardContentProps) {
  const displayName = getDisplayName(profile);
  const overviewValue =
    availabilityStatus === 'ready' && openSlotCount !== null
      ? `${openSlotCount} Open`
      : '—';
  const overviewHint =
    availabilityStatus === 'ready'
      ? `Out of ${totalSlots} hourly slots (6 AM – 12 AM)`
      : availabilityStatus === 'error'
        ? 'Tap to retry availability'
        : 'Checking today’s slot availability…';
  const handleOverviewPress =
    availabilityStatus === 'error' ? onRetryAvailability : onBookSlotPress;

  const upcomingPreview = upcomingBookings.slice(0, UPCOMING_PREVIEW_LIMIT);
  const previousPreview = previousBookings.slice(0, PREVIOUS_PREVIEW_LIMIT);
  const nextBooking = upcomingBookings[0] ?? null;

  const activeBookingsValue = bookingsStatus === 'ready' ? String(upcomingBookings.length) : '—';
  const activeBookingsHint =
    bookingsStatus === 'ready'
      ? nextBooking
        ? formatNextMatchHint(nextBooking)
        : 'No active bookings yet'
      : bookingsStatus === 'error'
        ? 'Tap to retry bookings'
        : 'Loading your bookings…';

  return (
    <>
      <View
        style={[
          styles.welcomeRow,
          {
            flexDirection: isSm ? 'row' : 'column',
            alignItems: isSm ? 'center' : 'flex-start',
          },
        ]}>
        <View style={styles.welcomeCopy}>
          <Text style={styles.welcomeTitle}>Welcome, {displayName}</Text>
          <Text style={styles.welcomeSubtitle}>
            Thiruvegappura Panchayat Ground • {dateLabel}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={onBookSlotPress}
          style={({ pressed }) => [
            styles.primaryButton,
            !isSm && styles.primaryButtonStacked,
            pressed && styles.primaryButtonPressed,
          ]}>
          <AppIcon name="calendarAddOn" size={20} color={Colors.onPrimary} />
          <Text style={styles.primaryButtonLabel}>Book a Ground Slot</Text>
        </Pressable>
      </View>

      <View style={[styles.statsGrid, { flexDirection: isSm ? 'row' : 'column' }]}>
        <Pressable
          accessibilityRole={bookingsStatus === 'error' ? 'button' : undefined}
          accessibilityLabel={
            bookingsStatus === 'error' ? 'Retry loading active bookings' : undefined
          }
          disabled={bookingsStatus !== 'error'}
          onPress={bookingsStatus === 'error' ? onRetryBookings : undefined}
          style={({ pressed }) => [
            styles.statCard,
            isSm && styles.statCardWide,
            pressed && styles.statCardPressed,
          ]}>
          <View style={styles.statCopy}>
            <Text style={styles.statLabel}>Total Active Bookings</Text>
            <Text style={styles.statValuePrimary}>{activeBookingsValue}</Text>
            <Text style={styles.statHint}>{activeBookingsHint}</Text>
          </View>
          <View style={styles.statIconContainer}>
            <AppIcon name="eventAvailable" size={24} color={Colors.onPrimaryContainer} />
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Today's Ground Overview"
          onPress={handleOverviewPress}
          style={({ pressed }) => [
            styles.statCard,
            styles.overviewCard,
            isSm && styles.statCardWide,
            pressed && styles.overviewCardPressed,
          ]}>
          <View style={styles.statCopy}>
            <Text style={styles.overviewLabel}>Today&apos;s Ground Overview</Text>
            <Text style={styles.overviewValue}>{overviewValue}</Text>
            <Text style={styles.overviewHint}>{overviewHint}</Text>
          </View>
          <View style={styles.overviewIconContainer}>
            <AppIcon name="arrowForward" size={24} color={Colors.onPrimary} />
          </View>
        </Pressable>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Bookings</Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={onViewBookingsPress}
            style={({ pressed }) => pressed && styles.linkPressed}>
            <Text style={styles.viewAllLabel}>View All</Text>
          </Pressable>
        </View>

        {bookingsStatus === 'loading' ? (
          <BookingStateCard loading message="Loading your bookings…" />
        ) : bookingsStatus === 'error' ? (
          <BookingStateCard
            message={bookingsMessage ?? 'Unable to load your bookings. Please try again.'}
            onRetry={onRetryBookings}
          />
        ) : upcomingPreview.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <AppIcon name="eventAvailable" size={22} color={Colors.onPrimaryContainer} />
            </View>
            <Text style={styles.emptyTitle}>No upcoming bookings</Text>
            <Text style={styles.emptyText}>Book a ground slot for your next match.</Text>
          </View>
        ) : (
          <View style={[styles.upcomingGrid, { flexDirection: isMd ? 'row' : 'column' }]}>
            {upcomingPreview.map((booking) => (
              <UpcomingBookingCard
                key={booking.id}
                booking={booking}
                isWide={isMd}
                onDetailsPress={onBookingDetailsPress}
                onCancelPress={onCancelBookingPress}
              />
            ))}
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Previous Bookings</Text>

        {bookingsStatus === 'loading' ? (
          <BookingStateCard loading message="Loading previous bookings…" />
        ) : bookingsStatus === 'error' ? (
          <BookingStateCard
            message="Unable to load previous bookings."
            onRetry={onRetryBookings}
          />
        ) : previousPreview.length === 0 ? (
          <View style={styles.previousEmptyCard}>
            <View style={styles.previousIconCircle}>
              <AppIcon name="history" size={18} color={Colors.onSurfaceVariant} />
            </View>
            <View style={styles.previousEmptyCopy}>
              <Text style={styles.emptyTitle}>No previous bookings yet</Text>
              <Text style={styles.emptyText}>
                Completed and cancelled bookings will appear here.
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.previousListCard}>
            {previousPreview.map((booking, index) => {
              const isCancelled = booking.status === 'cancelled';

              return (
                <View
                  key={booking.id}
                  style={[styles.previousRow, index > 0 && styles.previousRowDivider]}>
                  <View style={styles.previousRowCopy}>
                    <Text style={styles.previousTitle}>
                      {formatPreviousBookingLine(booking)}
                    </Text>
                    <Text style={styles.previousMeta}>
                      {booking.code} • {GROUND_NAME}
                    </Text>
                  </View>
                  <StatusPill
                    label={isCancelled ? 'Cancelled' : 'Completed'}
                    tone={isCancelled ? 'cancelled' : 'completed'}
                    showDot={false}
                  />
                </View>
              );
            })}
          </View>
        )}
      </View>
    </>
  );
}

function UpcomingBookingCard({
  booking,
  isWide,
  onDetailsPress,
  onCancelPress,
}: {
  booking: Booking;
  isWide: boolean;
  onDetailsPress: (booking: Booking) => void;
  onCancelPress: (booking: Booking) => void;
}) {
  const cancellable = canCancelBooking(booking);

  return (
    <View style={[styles.bookingCard, isWide && styles.bookingCardWide]}>
      <View style={styles.bookingCardBody}>
        <View style={styles.bookingCardHeader}>
          <View style={styles.bookingCardHeaderCopy}>
            <Text style={styles.bookingCode}>{booking.code}</Text>
            <Text style={styles.bookingTime}>
              {formatBookingTimeRange(booking.startHour, booking.durationHours)}
            </Text>
          </View>
          <StatusPill label="Upcoming" tone="upcoming" />
        </View>
        <Text style={styles.bookingDate}>{formatBookingDateLine(booking)}</Text>
        <Text style={styles.bookingGround}>{GROUND_NAME}</Text>
      </View>

      <View style={[styles.bookingFooter, !cancellable && styles.bookingFooterSpread]}>
        {cancellable ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Cancel booking ${booking.code}`}
            onPress={() => onCancelPress(booking)}
            style={({ pressed }) => [styles.cancelButton, pressed && styles.buttonPressed]}>
            <Text style={styles.cancelButtonLabel}>Cancel Booking</Text>
          </Pressable>
        ) : (
          <>
            <Text style={styles.bookingCountdown}>{'Starts in < 12 hrs'}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`View details for booking ${booking.code}`}
              onPress={() => onDetailsPress(booking)}
              style={({ pressed }) => [styles.detailsButton, pressed && styles.buttonPressed]}>
              <Text style={styles.detailsButtonLabel}>Details</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}

function BookingStateCard({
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
  welcomeRow: {
    justifyContent: 'space-between',
    gap: 16,
  },
  welcomeCopy: {
    flexShrink: 1,
  },
  welcomeTitle: {
    ...Typography.headlineMd,
    color: Colors.onSurface,
  },
  welcomeSubtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  primaryButton: {
    minHeight: 48,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  primaryButtonStacked: {
    alignSelf: 'flex-start',
  },
  primaryButtonPressed: {
    backgroundColor: Colors.secondary,
  },
  primaryButtonLabel: {
    ...Typography.labelLg,
    color: Colors.onPrimary,
  },
  statsGrid: {
    gap: 16,
    alignItems: 'stretch',
  },
  statCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    ...CARD_SHADOW,
  },
  statCardWide: {
    flex: 1,
    minWidth: 0,
  },
  statCardPressed: {
    backgroundColor: Colors.surfaceContainerLow,
  },
  statCopy: {
    flexShrink: 1,
    gap: 4,
  },
  statLabel: {
    ...Typography.labelMd,
    color: Colors.onSurfaceVariant,
  },
  statValuePrimary: {
    ...Typography.headlineLg,
    color: Colors.primary,
    fontVariant: ['tabular-nums'],
  },
  statHint: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  overviewCard: {
    backgroundColor: Colors.primaryContainer,
  },
  overviewCardPressed: {
    backgroundColor: Colors.surfaceContainerHigh,
  },
  overviewLabel: {
    ...Typography.labelMd,
    color: Colors.onPrimaryContainer,
  },
  overviewValue: {
    ...Typography.headlineLg,
    color: Colors.onPrimaryContainer,
    fontVariant: ['tabular-nums'],
  },
  overviewHint: {
    ...Typography.labelSm,
    color: Colors.onPrimaryContainer,
  },
  overviewIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    ...Typography.titleLg,
    color: Colors.onSurface,
  },
  viewAllLabel: {
    ...Typography.labelMd,
    color: Colors.primary,
  },
  linkPressed: {
    opacity: 0.6,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  upcomingGrid: {
    gap: 16,
    alignItems: 'stretch',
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
    color: Colors.primary,
    fontVariant: ['tabular-nums'],
  },
  bookingTime: {
    ...Typography.titleLg,
    color: Colors.onSurface,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  bookingDate: {
    ...Typography.bodyMd,
    color: Colors.onSurface,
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
    justifyContent: 'flex-end',
    gap: 8,
  },
  bookingFooterSpread: {
    justifyContent: 'space-between',
  },
  bookingCountdown: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
    flexShrink: 1,
  },
  detailsButton: {
    minHeight: 40,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onSurfaceVariant,
  },
  cancelButton: {
    minHeight: 40,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.errorContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onErrorContainer,
  },
  stateCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    padding: 24,
    minHeight: 120,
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
  emptyCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    padding: 24,
    alignItems: 'center',
    gap: 8,
    ...CARD_SHADOW,
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    ...Typography.titleMd,
    color: Colors.onSurface,
    textAlign: 'center',
  },
  emptyText: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
  },
  previousEmptyCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...CARD_SHADOW,
  },
  previousIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  previousEmptyCopy: {
    flexShrink: 1,
    gap: 2,
  },
  previousListCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    ...CARD_SHADOW,
  },
  previousRow: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  previousRowDivider: {
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
  },
  previousRowCopy: {
    flexShrink: 1,
    minWidth: 0,
  },
  previousTitle: {
    ...Typography.labelLg,
    color: Colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  previousMeta: {
    ...Typography.labelSm,
    fontFamily: Fonts.mono,
    color: Colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
});
