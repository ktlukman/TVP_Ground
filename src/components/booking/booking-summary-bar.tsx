import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/ui/app-icon';
import { Colors, Layout, Radius, Typography } from '@/constants/theme';
import { formatBookingTimeRange } from '@/lib/bookings';
import { formatSlotDateShort } from '@/lib/ground-availability';

type BookingSummaryBarProps = {
  selectedDate: string;
  startHour: number | null;
  emptyText: string;
  isLg: boolean;
  onContinuePress: () => void;
};

export function BookingSummaryBar({
  selectedDate,
  startHour,
  emptyText,
  isLg,
  onContinuePress,
}: BookingSummaryBarProps) {
  const insets = useSafeAreaInsets();
  const hasSelection = startHour !== null;
  const summaryText = hasSelection
    ? `${formatSlotDateShort(selectedDate)} • ${formatBookingTimeRange(startHour, 1)}`
    : emptyText;

  return (
    <View
      style={[
        styles.container,
        {
          paddingHorizontal: isLg ? Layout.pagePaddingSm : Layout.pagePadding,
          paddingBottom: isLg ? 12 + insets.bottom : 12,
        },
      ]}>
      <View style={styles.inner}>
        <View style={styles.summaryCopy}>
          <Text style={styles.summaryLabel}>Selected Slot (1 Hour)</Text>
          <Text style={styles.summaryValue} numberOfLines={1}>
            {summaryText}
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !hasSelection }}
          disabled={!hasSelection}
          onPress={onContinuePress}
          style={({ pressed }) => [
            styles.continueButton,
            pressed && hasSelection && styles.continueButtonPressed,
            !hasSelection && styles.continueButtonDisabled,
          ]}>
          <Text style={styles.continueLabel}>Continue to Booking</Text>
          <AppIcon name="arrowForward" size={20} color={Colors.onPrimary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
    paddingTop: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  inner: {
    width: '100%',
    maxWidth: Layout.dashboardMaxWidth,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  summaryCopy: {
    flexShrink: 1,
    minWidth: 0,
    gap: 2,
  },
  summaryLabel: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
  },
  summaryValue: {
    ...Typography.titleMd,
    color: Colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  continueButton: {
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
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  continueButtonPressed: {
    backgroundColor: Colors.secondary,
  },
  continueButtonDisabled: {
    opacity: 0.45,
  },
  continueLabel: {
    ...Typography.labelLg,
    color: Colors.onPrimary,
  },
});
