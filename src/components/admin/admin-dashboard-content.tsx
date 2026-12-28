import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { StatusPill, type PillTone } from '@/components/ui/status-pill';
import { Colors, Radius, Typography } from '@/constants/theme';
import type { AdminBooking, AdminBookingStatus } from '@/lib/admin';
import {
  formatBookingDuration,
  formatBookingTimeRange,
} from '@/lib/bookings';
import { formatSlotDate } from '@/lib/ground-availability';
import { formatMobileNumber } from '@/lib/profile';

export type AdminBookingFilter = 'all' | AdminBookingStatus;

export type AdminToast = {
  tone: 'success' | 'error';
  message: string;
};

const FILTERS: readonly { value: AdminBookingFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_PRESENTATION: Record<
  AdminBookingStatus,
  { label: string; tone: PillTone }
> = {
  pending: { label: 'Pending', tone: 'pending' },
  confirmed: { label: 'Confirmed', tone: 'available' },
  completed: { label: 'Completed', tone: 'completed' },
  cancelled: { label: 'Cancelled', tone: 'cancelled' },
};

const CARD_SHADOW = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 2,
  elevation: 1,
} as const;

type AdminDashboardContentProps = {
  isSm: boolean;
  isMd: boolean;
  isLg: boolean;
  dateLabel: string;
  availabilityStatus: 'loading' | 'error' | 'ready';
  openSlotCount: number | null;
  totalSlots: number;
  bookingsStatus: 'loading' | 'error' | 'ready';
  bookingsMessage: string | null;
  bookings: AdminBooking[];
  approvingBookingId: string | null;
  toast: AdminToast | null;
  onDismissToast: () => void;
  onRetryBookings: () => void;
  onRetryAvailability: () => void;
  onBlockMaintenancePress: () => void;
  onApproveBookingPress: (booking: AdminBooking) => void;
  onCancelBookingPress: (booking: AdminBooking) => void;
  onBookingsSectionLayout?: (y: number) => void;
};

export function AdminDashboardContent({
  isSm,
  isMd,
  isLg,
  dateLabel,
  availabilityStatus,
  openSlotCount,
  totalSlots,
  bookingsStatus,
  bookingsMessage,
  bookings,
  approvingBookingId,
  toast,
  onDismissToast,
  onRetryBookings,
  onRetryAvailability,
  onBlockMaintenancePress,
  onApproveBookingPress,
  onCancelBookingPress,
  onBookingsSectionLayout,
}: AdminDashboardContentProps) {
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [filter, setFilter] = useState<AdminBookingFilter>('all');

  const counts = useMemo<Record<AdminBookingFilter, number>>(() => {
    const nextCounts: Record<AdminBookingFilter, number> = {
      all: bookings.length,
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };

    for (const booking of bookings) {
      nextCounts[booking.status] += 1;
    }

    return nextCounts;
  }, [bookings]);

  const normalizedQuery = query.trim().toLowerCase();
  const queryDigits = normalizedQuery.replace(/\D/g, '');

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      if (filter !== 'all' && booking.status !== filter) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const mobileFormatted = booking.mobile ? formatMobileNumber(booking.mobile) : '';
      const haystack = [
        booking.code,
        booking.residentName,
        booking.mobile ?? '',
        mobileFormatted,
        booking.email ?? '',
      ]
        .join(' ')
        .toLowerCase();

      if (haystack.includes(normalizedQuery)) {
        return true;
      }

      if (queryDigits.length >= 4 && booking.mobile) {
        return booking.mobile.replace(/\D/g, '').includes(queryDigits);
      }

      return false;
    });
  }, [bookings, filter, normalizedQuery, queryDigits]);

  const bookingsReady = bookingsStatus === 'ready';
  const totalBookingsValue = bookingsReady ? String(bookings.length) : '—';
  const pendingValue = bookingsReady ? String(counts.pending) : '—';
  const totalBreakdown = bookingsReady
    ? `${counts.confirmed} confirmed • ${counts.pending} pending`
    : bookingsStatus === 'error'
      ? 'Unable to load bookings'
      : 'Loading bookings…';

  const openSlotsValue =
    availabilityStatus === 'ready' && openSlotCount !== null
      ? `${openSlotCount} / ${totalSlots}`
      : `— / ${totalSlots}`;
  const openSlotsHint =
    availabilityStatus === 'ready'
      ? '6:00 AM – 12:00 AM'
      : availabilityStatus === 'error'
        ? 'Tap to retry availability'
        : 'Checking today’s slots…';

  const visibleCountLabel = bookingsReady
    ? `Showing ${filteredBookings.length} ${filteredBookings.length === 1 ? 'booking' : 'bookings'}`
    : bookingsStatus === 'error'
      ? 'Unable to load'
      : 'Loading bookings…';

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
          <Text style={styles.pageTitle}>Manage User Bookings</Text>
          <Text style={styles.pageSubtitle}>
            Thiruvegappura Panchayat Ground • {dateLabel}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={onBlockMaintenancePress}
          style={({ pressed }) => [
            styles.primaryButton,
            !isSm && styles.primaryButtonStacked,
            pressed && styles.primaryButtonPressed,
          ]}>
          <AppIcon name="build" size={20} color={Colors.onPrimary} />
          <Text style={styles.primaryButtonLabel}>Block Maintenance Slot</Text>
        </Pressable>
      </View>

      <View
        style={[styles.metricsGrid, { flexDirection: isSm ? 'row' : 'column' }]}
        accessibilityLabel="Booking metrics">
        <View style={[styles.statCard, isSm && styles.statCardWide]}>
          <View style={styles.statCopy}>
            <Text style={styles.statLabel}>Total Bookings</Text>
            <Text style={styles.statValuePrimary}>{totalBookingsValue}</Text>
            <Text style={styles.statHint}>{totalBreakdown}</Text>
          </View>
          <View style={styles.statIconContainer}>
            <AppIcon name="eventAvailable" size={24} color={Colors.onPrimaryContainer} />
          </View>
        </View>

        <View style={[styles.statCard, isSm && styles.statCardWide]}>
          <View style={styles.statCopy}>
            <Text style={styles.statLabel}>Pending Approvals</Text>
            <Text style={styles.statValuePending}>{pendingValue}</Text>
            <Text style={styles.statHint}>Awaiting admin review</Text>
          </View>
          <View style={[styles.statIconContainer, styles.statIconWarning]}>
            <AppIcon name="pendingActions" size={24} color={Colors.onWarningContainer} />
          </View>
        </View>

        <Pressable
          accessibilityRole={availabilityStatus === 'error' ? 'button' : undefined}
          accessibilityLabel={
            availabilityStatus === 'error' ? 'Retry loading today’s slots' : undefined
          }
          disabled={availabilityStatus !== 'error'}
          onPress={
            availabilityStatus === 'error' ? onRetryAvailability : undefined
          }
          style={({ pressed }) => [
            styles.statCard,
            styles.statCardPrimary,
            isSm && styles.statCardWide,
            pressed && styles.statCardPressed,
          ]}>
          <View style={styles.statCopy}>
            <Text style={styles.statLabelPrimary}>Open Slots Today</Text>
            <Text style={styles.statValueOnPrimary}>{openSlotsValue}</Text>
            <Text style={styles.statHintPrimary}>{openSlotsHint}</Text>
          </View>
          <View style={[styles.statIconContainer, styles.statIconPrimary]}>
            <AppIcon name="schedule" size={24} color={Colors.onPrimary} />
          </View>
        </Pressable>
      </View>

      <View
        style={[
          styles.controlsCard,
          {
            flexDirection: isMd ? 'row' : 'column',
            alignItems: isMd ? 'center' : 'stretch',
          },
        ]}>
        <View
          style={[
            styles.searchBox,
            isMd ? styles.searchBoxWide : styles.searchBoxFull,
            searchFocused && styles.searchBoxFocused,
          ]}>
          <View pointerEvents="none" style={styles.searchIcon}>
            <AppIcon name="search" size={20} color={Colors.onSurfaceVariant} />
          </View>
          <TextInput
            accessibilityLabel="Search bookings"
            value={query}
            onChangeText={setQuery}
            placeholder="Search resident, phone, or ID (TGP-...)"
            placeholderTextColor={Colors.outline}
            selectionColor={Colors.primary}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            style={[styles.searchInput, query.length > 0 && styles.searchInputWithClear]}
          />
          {query.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={8}
              onPress={() => setQuery('')}
              style={({ pressed }) => [
                styles.searchClearButton,
                pressed && styles.searchClearButtonPressed,
              ]}>
              <AppIcon name="close" size={16} color={Colors.onSurfaceVariant} />
            </Pressable>
          ) : null}
        </View>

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
      </View>

      {toast ? <ToastBanner toast={toast} onDismiss={onDismissToast} /> : null}

      <View
        style={styles.bookingsSection}
        accessibilityLabel="User bookings list"
        onLayout={(event) => {
          onBookingsSectionLayout?.(event.nativeEvent.layout.y);
        }}>
        <View style={styles.bookingsHeader}>
          <Text style={styles.sectionTitle}>Resident Bookings</Text>
          <Text style={styles.visibleCount}>{visibleCountLabel}</Text>
        </View>

        {bookingsStatus === 'loading' ? (
          <View style={styles.stateCard}>
            <ActivityIndicator color={Colors.primary} />
            <Text style={styles.stateMessage}>Loading resident bookings…</Text>
          </View>
        ) : bookingsStatus === 'error' ? (
          <View style={styles.stateCard}>
            <AppIcon name="error" size={24} color={Colors.error} />
            <Text style={styles.stateMessage}>
              {bookingsMessage ?? 'Unable to load resident bookings. Please try again.'}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onRetryBookings}
              style={({ pressed }) => [
                styles.retryButton,
                pressed && styles.buttonPressed,
              ]}>
              <Text style={styles.retryButtonLabel}>Try Again</Text>
            </Pressable>
          </View>
        ) : filteredBookings.length === 0 ? (
          <View style={styles.emptyCard}>
            <AppIcon name="eventBusy" size={32} color={Colors.onSurfaceVariant} />
            <Text style={styles.emptyTitle}>
              {bookings.length === 0 ? 'No bookings yet' : 'No matching bookings'}
            </Text>
            <Text style={styles.emptyText}>
              {bookings.length === 0
                ? 'Resident bookings will appear here as soon as they are made.'
                : 'Try clearing your search or switching status filters.'}
            </Text>
          </View>
        ) : (
          <BookingGrid
            bookings={filteredBookings}
            isLg={isLg}
            approvingBookingId={approvingBookingId}
            onApproveBookingPress={onApproveBookingPress}
            onCancelBookingPress={onCancelBookingPress}
          />
        )}
      </View>
    </>
  );
}

function ToastBanner({
  toast,
  onDismiss,
}: {
  toast: AdminToast;
  onDismiss: () => void;
}) {
  const isError = toast.tone === 'error';

  return (
    <View
      accessibilityRole={isError ? 'alert' : undefined}
      accessibilityLiveRegion={isError ? 'assertive' : 'polite'}
      style={[
        styles.toast,
        isError ? styles.toastError : styles.toastSuccess,
      ]}>
      <View style={styles.toastContent}>
        <AppIcon
          name={isError ? 'error' : 'checkCircle'}
          size={20}
          color={isError ? Colors.onErrorContainer : Colors.onSuccessContainer}
        />
        <Text
          style={[
            styles.toastText,
            isError ? styles.toastTextError : styles.toastTextSuccess,
          ]}>
          {toast.message}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss notification"
        hitSlop={8}
        onPress={onDismiss}
        style={({ pressed }) => [
          styles.toastDismiss,
          pressed && styles.toastDismissPressed,
        ]}>
        <AppIcon
          name="close"
          size={18}
          color={isError ? Colors.onErrorContainer : Colors.onSuccessContainer}
        />
      </Pressable>
    </View>
  );
}

function BookingGrid({
  bookings,
  isLg,
  approvingBookingId,
  onApproveBookingPress,
  onCancelBookingPress,
}: {
  bookings: AdminBooking[];
  isLg: boolean;
  approvingBookingId: string | null;
  onApproveBookingPress: (booking: AdminBooking) => void;
  onCancelBookingPress: (booking: AdminBooking) => void;
}) {
  if (!isLg) {
    return (
      <View style={styles.bookingGrid}>
        {bookings.map((booking) => (
          <AdminBookingCard
            key={booking.id}
            booking={booking}
            isWide={false}
            isApproving={approvingBookingId === booking.id}
            onApproveBookingPress={onApproveBookingPress}
            onCancelBookingPress={onCancelBookingPress}
          />
        ))}
      </View>
    );
  }

  const rows: AdminBooking[][] = [];
  for (let index = 0; index < bookings.length; index += 2) {
    rows.push(bookings.slice(index, index + 2));
  }

  return (
    <View style={styles.bookingGrid}>
      {rows.map((row) => (
        <View key={row.map((booking) => booking.id).join('|')} style={styles.bookingRow}>
          {row.map((booking) => (
            <AdminBookingCard
              key={booking.id}
              booking={booking}
              isWide
              isApproving={approvingBookingId === booking.id}
              onApproveBookingPress={onApproveBookingPress}
              onCancelBookingPress={onCancelBookingPress}
            />
          ))}
          {row.length === 1 ? <View style={styles.bookingRowSpacer} /> : null}
        </View>
      ))}
    </View>
  );
}

function AdminBookingCard({
  booking,
  isWide,
  isApproving,
  onApproveBookingPress,
  onCancelBookingPress,
}: {
  booking: AdminBooking;
  isWide: boolean;
  isApproving: boolean;
  onApproveBookingPress: (booking: AdminBooking) => void;
  onCancelBookingPress: (booking: AdminBooking) => void;
}) {
  const presentation = STATUS_PRESENTATION[booking.status];
  const contactLine = booking.mobile
    ? formatMobileNumber(booking.mobile)
    : (booking.email ?? 'No contact details');
  const metaLine = `${contactLine} • ${formatBookingDuration(booking.durationHours)}`;
  const scheduleLine = `${formatSlotDate(booking.slotDate)} • ${formatBookingTimeRange(
    booking.startHour,
    booking.durationHours
  )}`;

  return (
    <View style={[styles.bookingCard, isWide && styles.bookingCardWide]}>
      <View style={styles.bookingCardBody}>
        <View style={styles.bookingCardHeader}>
          <View style={styles.bookingCardHeaderCopy}>
            <Text style={styles.bookingCode}>{booking.code}</Text>
            <Text style={styles.bookingName}>{booking.residentName}</Text>
          </View>
          <StatusPill label={presentation.label} tone={presentation.tone} />
        </View>

        <View style={styles.bookingDetails}>
          <Text style={styles.bookingSchedule}>{scheduleLine}</Text>
          <Text style={styles.bookingMeta}>{metaLine}</Text>
          {booking.status === 'cancelled' && booking.cancellationReason ? (
            <Text style={styles.bookingReason}>
              Reason: {booking.cancellationReason}
            </Text>
          ) : null}
        </View>
      </View>

      {booking.status === 'pending' ? (
        <View style={[styles.bookingFooter, styles.bookingFooterEnd]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Cancel booking ${booking.code}`}
            disabled={isApproving}
            onPress={() => onCancelBookingPress(booking)}
            style={({ pressed }) => [
              styles.cancelButton,
              pressed && styles.buttonPressed,
              isApproving && styles.buttonDisabled,
            ]}>
            <Text style={styles.cancelButtonLabel}>Cancel</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Approve booking ${booking.code}`}
            accessibilityState={{ disabled: isApproving, busy: isApproving }}
            disabled={isApproving}
            onPress={() => onApproveBookingPress(booking)}
            style={({ pressed }) => [
              styles.approveButton,
              pressed && !isApproving && styles.approveButtonPressed,
              isApproving && styles.buttonDisabled,
            ]}>
            {isApproving ? (
              <ActivityIndicator size="small" color={Colors.onPrimary} />
            ) : (
              <AppIcon name="check" size={18} color={Colors.onPrimary} />
            )}
            <Text style={styles.approveButtonLabel}>Approve</Text>
          </Pressable>
        </View>
      ) : booking.status === 'confirmed' ? (
        <View style={[styles.bookingFooter, styles.bookingFooterEnd]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Cancel booking ${booking.code}`}
            onPress={() => onCancelBookingPress(booking)}
            style={({ pressed }) => [
              styles.cancelButton,
              pressed && styles.buttonPressed,
            ]}>
            <Text style={styles.cancelButtonLabel}>Cancel Booking</Text>
          </Pressable>
        </View>
      ) : booking.status === 'completed' ? (
        <View style={[styles.bookingFooter, styles.bookingFooterSpread]}>
          <Text style={styles.footerNote}>Booking completed</Text>
          <Text style={styles.footerAccent}>Slot closed</Text>
        </View>
      ) : (
        <View style={[styles.bookingFooter, styles.bookingFooterSpread]}>
          <Text style={styles.footerNote}>
            {booking.cancelledBy === 'admin'
              ? 'Cancelled by admin'
              : booking.cancelledBy === 'resident'
                ? 'Cancelled by resident'
                : 'Cancelled'}
          </Text>
          <Text style={styles.footerAccent}>Slot reopened automatically</Text>
        </View>
      )}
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
    gap: 2,
  },
  pageTitle: {
    ...Typography.headlineMd,
    color: Colors.onSurface,
  },
  pageSubtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  primaryButton: {
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...CARD_SHADOW,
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
  metricsGrid: {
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
    gap: 12,
    ...CARD_SHADOW,
  },
  statCardWide: {
    flex: 1,
    minWidth: 0,
  },
  statCardPrimary: {
    backgroundColor: Colors.primaryContainer,
  },
  statCardPressed: {
    opacity: 0.8,
  },
  statCopy: {
    flexShrink: 1,
    minWidth: 0,
    gap: 4,
  },
  statLabel: {
    ...Typography.labelMd,
    color: Colors.onSurfaceVariant,
  },
  statLabelPrimary: {
    ...Typography.labelMd,
    color: Colors.onPrimaryContainer,
  },
  statValuePrimary: {
    ...Typography.headlineLg,
    color: Colors.primary,
    fontVariant: ['tabular-nums'],
  },
  statValuePending: {
    ...Typography.headlineLg,
    color: Colors.warning,
    fontVariant: ['tabular-nums'],
  },
  statValueOnPrimary: {
    ...Typography.headlineLg,
    color: Colors.onPrimaryContainer,
    fontVariant: ['tabular-nums'],
  },
  statHint: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
  },
  statHintPrimary: {
    ...Typography.labelSm,
    color: Colors.onPrimaryContainer,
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
  statIconWarning: {
    backgroundColor: Colors.warningContainer,
  },
  statIconPrimary: {
    backgroundColor: Colors.primary,
  },
  controlsCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    padding: 16,
    gap: 16,
    ...CARD_SHADOW,
  },
  searchBox: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceContainerLowest,
  },
  searchBoxWide: {
    flex: 1,
    maxWidth: 448,
    minWidth: 0,
  },
  searchBoxFull: {
    width: '100%',
  },
  searchBoxFocused: {
    borderColor: Colors.primary,
    boxShadow: '0 0 0 2px rgba(20, 83, 45, 0.2)',
  },
  searchIcon: {
    paddingLeft: 14,
    paddingRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 46,
    paddingVertical: 10,
    paddingRight: 14,
    ...Typography.bodyMd,
    color: Colors.onSurface,
  },
  searchInputWithClear: {
    paddingRight: 4,
  },
  searchClearButton: {
    width: 36,
    height: 36,
    marginRight: 6,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchClearButtonPressed: {
    backgroundColor: Colors.surfaceContainerLow,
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
    paddingVertical: 8,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
  },
  filterPillInactive: {
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  filterPillActivePressed: {
    backgroundColor: Colors.secondary,
  },
  filterPillInactivePressed: {
    backgroundColor: Colors.surfaceContainer,
  },
  filterPillLabel: {
    ...Typography.labelMd,
  },
  filterPillLabelActive: {
    color: Colors.onPrimary,
  },
  filterPillLabelInactive: {
    color: Colors.onSurfaceVariant,
  },
  toast: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  toastSuccess: {
    backgroundColor: Colors.successContainer,
    borderColor: 'rgba(21, 128, 61, 0.3)',
  },
  toastError: {
    backgroundColor: Colors.errorContainer,
    borderColor: 'rgba(186, 26, 26, 0.3)',
  },
  toastContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  toastText: {
    ...Typography.labelMd,
    flexShrink: 1,
  },
  toastTextSuccess: {
    color: Colors.onSuccessContainer,
  },
  toastTextError: {
    color: Colors.onErrorContainer,
  },
  toastDismiss: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  toastDismissPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  bookingsSection: {
    gap: 12,
  },
  bookingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  sectionTitle: {
    ...Typography.titleLg,
    color: Colors.onSurface,
  },
  visibleCount: {
    ...Typography.labelMd,
    color: Colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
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
    padding: 32,
    alignItems: 'center',
    gap: 8,
    ...CARD_SHADOW,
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
    color: Colors.primary,
    fontVariant: ['tabular-nums'],
  },
  bookingName: {
    ...Typography.titleMd,
    color: Colors.onSurface,
    marginTop: 2,
  },
  bookingDetails: {
    gap: 4,
  },
  bookingSchedule: {
    ...Typography.bodyMd,
    color: Colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  bookingMeta: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  bookingReason: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
  },
  bookingFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    rowGap: 4,
  },
  bookingFooterEnd: {
    justifyContent: 'flex-end',
  },
  bookingFooterSpread: {
    justifyContent: 'space-between',
  },
  footerNote: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
  },
  footerAccent: {
    ...Typography.labelSm,
    color: Colors.primary,
  },
  cancelButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.errorContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onErrorContainer,
  },
  approveButton: {
    minHeight: 44,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  approveButtonPressed: {
    backgroundColor: Colors.secondary,
  },
  approveButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
});
