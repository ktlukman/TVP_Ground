import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/ui/app-icon';
import { Colors, Layout, Radius, Typography } from '@/constants/theme';
import {
  GROUND_NAME,
  formatBookingCancellationNotice,
  formatBookingDuration,
  formatBookingTimeRange,
  type Booking,
} from '@/lib/bookings';
import { formatSlotDate } from '@/lib/ground-availability';

const CARD_SHADOW = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 2,
  elevation: 1,
} as const;

type BookingConfirmationContentProps = {
  isSm: boolean;
  displayName: string;
  slotDate: string;
  startHour: number;
  booking: Booking | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onBackPress: () => void;
  onConfirmPress: () => void;
  onViewBookingsPress: () => void;
  onDashboardPress: () => void;
};

export function BookingConfirmationContent({
  isSm,
  displayName,
  slotDate,
  startHour,
  booking,
  isSubmitting,
  errorMessage,
  onBackPress,
  onConfirmPress,
  onViewBookingsPress,
  onDashboardPress,
}: BookingConfirmationContentProps) {
  const insets = useSafeAreaInsets();
  const cardPadding = isSm ? 32 : 24;

  return (
    <View style={styles.screen}>
      <View style={[styles.headerShell, { paddingTop: insets.top }]}>
        <View style={styles.headerContainer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change slot"
            accessibilityState={{ disabled: isSubmitting }}
            disabled={isSubmitting}
            hitSlop={8}
            onPress={onBackPress}
            style={({ pressed }) => [
              styles.backLink,
              pressed && !isSubmitting && styles.backLinkPressed,
              isSubmitting && styles.backLinkDisabled,
            ]}>
            {({ pressed }) => (
              <>
                <AppIcon
                  name="arrowBack"
                  size={20}
                  color={pressed && !isSubmitting ? Colors.primary : Colors.onSurface}
                />
                <Text
                  style={[
                    styles.backLabel,
                    pressed && !isSubmitting && styles.backLabelPressed,
                  ]}>
                  Change Slot
                </Text>
              </>
            )}
          </Pressable>

          <Text style={styles.headerTitle} numberOfLines={1}>
            Booking Confirmation
          </Text>
          <View style={styles.headerSpacer} />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 32 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.main}>
          {booking ? (
            <SuccessCard
              booking={booking}
              cardPadding={cardPadding}
              isSm={isSm}
              onDashboardPress={onDashboardPress}
              onViewBookingsPress={onViewBookingsPress}
            />
          ) : (
            <ReviewCard
              cardPadding={cardPadding}
              displayName={displayName}
              errorMessage={errorMessage}
              isSm={isSm}
              isSubmitting={isSubmitting}
              onBackPress={onBackPress}
              onConfirmPress={onConfirmPress}
              slotDate={slotDate}
              startHour={startHour}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function DetailRow({
  label,
  value,
  divider = false,
  highlight = false,
  tabular = false,
}: {
  label: string;
  value: string;
  divider?: boolean;
  highlight?: boolean;
  tabular?: boolean;
}) {
  return (
    <View style={[styles.detailRow, divider && styles.detailRowDivider]}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text
        style={[
          styles.detailValue,
          highlight && styles.detailValueHighlight,
          tabular && styles.tabularNums,
        ]}>
        {value}
      </Text>
    </View>
  );
}

function ReviewCard({
  cardPadding,
  displayName,
  errorMessage,
  isSm,
  isSubmitting,
  onBackPress,
  onConfirmPress,
  slotDate,
  startHour,
}: {
  cardPadding: number;
  displayName: string;
  errorMessage: string | null;
  isSm: boolean;
  isSubmitting: boolean;
  onBackPress: () => void;
  onConfirmPress: () => void;
  slotDate: string;
  startHour: number;
}) {
  const cancellationNotice = formatBookingCancellationNotice(slotDate, startHour);

  return (
    <View style={[styles.card, { padding: cardPadding }]}>
      <View style={styles.headingBlock}>
        <Text style={styles.reviewTitle}>Review Your Booking</Text>
        <Text style={styles.reviewSubtitle}>
          Please check the details below before confirming your 1-hour slot.
        </Text>
      </View>

      <View style={styles.detailsList}>
        <DetailRow label="User Name" value={displayName} />
        <DetailRow label="Ground Name" value={GROUND_NAME} divider />
        <DetailRow label="Selected Date" value={formatSlotDate(slotDate)} divider tabular />
        <DetailRow
          label="Selected Time Slot"
          value={formatBookingTimeRange(startHour, 1)}
          divider
          highlight
          tabular
        />
        <DetailRow
          label="Booking Duration"
          value={formatBookingDuration(1)}
          divider
        />
      </View>

      <View style={styles.infoBanner}>
        <AppIcon
          name="info"
          size={20}
          color={Colors.onPrimaryContainer}
          style={styles.bannerIcon}
        />
        <Text style={styles.infoText}>{cancellationNotice}</Text>
      </View>

      {errorMessage ? (
        <View
          accessibilityRole="alert"
          accessibilityLiveRegion="assertive"
          style={styles.errorBanner}>
          <AppIcon
            name="error"
            size={20}
            color={Colors.onErrorContainer}
            style={styles.bannerIcon}
          />
          <Text style={styles.errorText}>{errorMessage}</Text>
        </View>
      ) : null}

      <View
        style={[
          styles.actions,
          { flexDirection: isSm ? 'row' : 'column' },
        ]}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isSubmitting }}
          disabled={isSubmitting}
          onPress={onBackPress}
          style={({ pressed }) => [
            styles.button,
            styles.secondaryButton,
            isSm && styles.buttonFlex,
            pressed && !isSubmitting && styles.secondaryButtonPressed,
            isSubmitting && styles.buttonDisabled,
          ]}>
          <Text style={styles.secondaryButtonLabel}>Cancel / Go Back</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ busy: isSubmitting, disabled: isSubmitting }}
          disabled={isSubmitting}
          onPress={onConfirmPress}
          style={({ pressed }) => [
            styles.button,
            styles.primaryButton,
            isSm && styles.buttonFlex,
            pressed && !isSubmitting && styles.primaryButtonPressed,
            isSubmitting && styles.buttonDisabled,
          ]}>
          {isSubmitting ? (
            <ActivityIndicator size="small" color={Colors.onPrimary} />
          ) : (
            <AppIcon name="checkCircle" size={20} color={Colors.onPrimary} />
          )}
          <Text style={styles.primaryButtonLabel}>
            {isSubmitting ? 'Confirming Booking…' : 'Confirm Booking'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function SuccessCard({
  booking,
  cardPadding,
  isSm,
  onDashboardPress,
  onViewBookingsPress,
}: {
  booking: Booking;
  cardPadding: number;
  isSm: boolean;
  onDashboardPress: () => void;
  onViewBookingsPress: () => void;
}) {
  const bookingDateTime = `${formatSlotDate(booking.slotDate)} • ${formatBookingTimeRange(
    booking.startHour,
    booking.durationHours
  )}`;

  return (
    <View style={[styles.card, styles.successCard, { padding: cardPadding }]}>
      <View style={styles.successIconCircle}>
        <AppIcon name="checkCircle" size={36} color={Colors.success} />
      </View>

      <View style={styles.successCopy}>
        <Text style={styles.successTitle}>
          Your Ground Slot Has Been Successfully Booked!
        </Text>
        <Text style={styles.successSubtitle}>
          This slot is now reserved for you and locked for other users.
        </Text>
      </View>

      <View style={styles.successInfoCard}>
        <View style={styles.successInfoRow}>
          <Text style={styles.successInfoLabel}>Booking Reference Number</Text>
          <View style={styles.referenceBadge}>
            <Text style={styles.referenceText}>{booking.code}</Text>
          </View>
        </View>

        <View style={styles.successInfoRow}>
          <Text style={styles.successInfoLabel}>Booking Date &amp; Time</Text>
          <Text
            style={[
              styles.successInfoValue,
              styles.successInfoValueLg,
              styles.tabularNums,
            ]}>
            {bookingDateTime}
          </Text>
        </View>

        <View style={styles.successInfoRow}>
          <Text style={styles.successInfoLabel}>Ground Name</Text>
          <Text style={styles.successInfoValue}>{GROUND_NAME}</Text>
        </View>
      </View>

      <View
        style={[
          styles.actions,
          { flexDirection: isSm ? 'row' : 'column' },
        ]}>
        <Pressable
          accessibilityRole="button"
          onPress={onViewBookingsPress}
          style={({ pressed }) => [
            styles.button,
            styles.primaryButton,
            isSm && styles.buttonFlex,
            pressed && styles.primaryButtonPressed,
          ]}>
          <Text style={styles.primaryButtonLabel}>View My Bookings</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={onDashboardPress}
          style={({ pressed }) => [
            styles.button,
            styles.secondaryButton,
            isSm && styles.buttonFlex,
            pressed && styles.secondaryButtonPressed,
          ]}>
          <Text style={styles.secondaryButtonLabel}>Back to Dashboard</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  headerShell: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant,
    zIndex: 10,
  },
  headerContainer: {
    width: '100%',
    maxWidth: Layout.focusedMaxWidth,
    alignSelf: 'center',
    minHeight: 64,
    paddingHorizontal: Layout.pagePadding,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  backLink: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backLinkPressed: {
    opacity: 0.75,
  },
  backLinkDisabled: {
    opacity: 0.5,
  },
  backLabel: {
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  backLabelPressed: {
    color: Colors.primary,
  },
  headerTitle: {
    ...Typography.titleMd,
    color: Colors.onSurface,
    textAlign: 'center',
    flexShrink: 0,
  },
  headerSpacer: {
    width: 64,
    flexShrink: 1,
  },
  scroll: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  scrollContent: {
    alignItems: 'center',
    paddingTop: 32,
  },
  main: {
    width: '100%',
    maxWidth: Layout.focusedMaxWidth,
    paddingHorizontal: Layout.pagePadding,
  },
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.xl,
    gap: 24,
    ...CARD_SHADOW,
  },
  headingBlock: {
    gap: 4,
  },
  reviewTitle: {
    ...Typography.headlineMd,
    color: Colors.onSurface,
  },
  reviewSubtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  detailsList: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  detailRow: {
    paddingVertical: 14,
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
    flexShrink: 0,
  },
  detailValue: {
    ...Typography.labelLg,
    color: Colors.onSurface,
    textAlign: 'right',
    flexShrink: 1,
  },
  detailValueHighlight: {
    ...Typography.titleMd,
    color: Colors.primary,
  },
  tabularNums: {
    fontVariant: ['tabular-nums'],
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Colors.primaryContainer,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Colors.errorContainer,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  bannerIcon: {
    marginTop: 2,
  },
  infoText: {
    ...Typography.bodyMd,
    color: Colors.onPrimaryContainer,
    flexShrink: 1,
  },
  errorText: {
    ...Typography.bodyMd,
    color: Colors.onErrorContainer,
    flexShrink: 1,
  },
  actions: {
    width: '100%',
    gap: 12,
    paddingTop: 8,
  },
  button: {
    minHeight: 48,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonFlex: {
    flex: 1,
    minWidth: 0,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  primaryButtonPressed: {
    backgroundColor: Colors.secondary,
  },
  primaryButtonLabel: {
    ...Typography.labelLg,
    color: Colors.onPrimary,
    textAlign: 'center',
    flexShrink: 1,
  },
  secondaryButton: {
    backgroundColor: Colors.primaryContainer,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  secondaryButtonPressed: {
    backgroundColor: Colors.surfaceContainerHigh,
  },
  secondaryButtonLabel: {
    ...Typography.labelLg,
    color: Colors.onPrimaryContainer,
    textAlign: 'center',
    flexShrink: 1,
  },
  successCard: {
    alignItems: 'center',
    gap: 20,
  },
  successIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.successContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successCopy: {
    alignItems: 'center',
    gap: 8,
  },
  successTitle: {
    ...Typography.headlineMd,
    color: Colors.onSurface,
    textAlign: 'center',
  },
  successSubtitle: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
  },
  successInfoCard: {
    width: '100%',
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    padding: 20,
    gap: 12,
  },
  successInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  successInfoLabel: {
    ...Typography.labelMd,
    color: Colors.onSurfaceVariant,
    flexShrink: 1,
  },
  successInfoValue: {
    ...Typography.labelMd,
    color: Colors.onSurface,
    textAlign: 'right',
    flexShrink: 1,
  },
  successInfoValueLg: {
    ...Typography.labelLg,
    color: Colors.onSurface,
  },
  referenceBadge: {
    backgroundColor: Colors.primaryContainer,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
    flexShrink: 0,
  },
  referenceText: {
    ...Typography.monoMd,
    color: Colors.primary,
    fontVariant: ['tabular-nums'],
  },
});
