import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { StatusPill } from '@/components/ui/status-pill';
import { Colors, Layout, Radius, Typography } from '@/constants/theme';
import { useTodayAvailability } from '@/hooks/use-today-availability';
import {
  countDayAvailability,
  formatSlotDate,
  summarizePeriod,
} from '@/lib/ground-availability';

const PERIODS: readonly {
  id: 'morning' | 'afternoon' | 'evening';
  title: string;
  icon: IconName;
  fromHour: number;
  toHour: number;
  verb: 'available' | 'open';
}[] = [
  {
    id: 'morning',
    title: 'Morning (6 AM – 12 PM)',
    icon: 'sunny',
    fromHour: 6,
    toHour: 11,
    verb: 'available',
  },
  {
    id: 'afternoon',
    title: 'Afternoon (12 PM – 5 PM)',
    icon: 'lightMode',
    fromHour: 12,
    toHour: 16,
    verb: 'available',
  },
  {
    id: 'evening',
    title: 'Evening (5 PM – 12 AM)',
    icon: 'nightsStay',
    fromHour: 17,
    toHour: 23,
    verb: 'open',
  },
];

type AvailabilitySectionProps = {
  isSm: boolean;
  onViewAllSlotsPress: () => void;
};

export function AvailabilitySection({ isSm, onViewAllSlotsPress }: AvailabilitySectionProps) {
  const { status, data, message, retry } = useTodayAvailability();
  const counts = status === 'ready' ? countDayAvailability(data.slots) : null;

  return (
    <View
      style={[
        styles.container,
        { paddingHorizontal: isSm ? Layout.pagePaddingSm : Layout.pagePadding },
      ]}>
      <View style={[styles.card, { padding: isSm ? 24 : 20 }]}>
        <View
          style={[
            styles.cardHeader,
            {
              flexDirection: isSm ? 'row' : 'column',
              alignItems: isSm ? 'center' : 'flex-start',
            },
          ]}>
          <View style={styles.headingBlock}>
            <Text style={styles.heading}>Today&apos;s Ground Availability</Text>
            <Text style={styles.subheading}>
              {status === 'ready'
                ? `${formatSlotDate(data.date)} • 1-hour slots from 6:00 AM to 12:00 AM`
                : status === 'error'
                  ? 'Unable to load today’s ground availability'
                  : 'Loading today’s ground availability…'}
            </Text>
          </View>

          {status === 'ready' && counts ? (
            <View style={styles.pillRow}>
              <StatusPill label={`${counts.available} Available`} tone="available" />
              <StatusPill label={`${counts.booked} Booked`} tone="booked" />
              {counts.maintenance > 0 ? (
                <StatusPill label={`${counts.maintenance} Maintenance`} tone="unavailable" />
              ) : null}
              {counts.unavailable > 0 ? (
                <StatusPill label={`${counts.unavailable} Unavailable`} tone="unavailable" />
              ) : null}
              <StatusPill label={`${counts.past} Past`} tone="unavailable" />
            </View>
          ) : null}
        </View>

        {status === 'ready' ? (
          <View style={[styles.periodGrid, { flexDirection: isSm ? 'row' : 'column' }]}>
            {PERIODS.map((period) => {
              const summary = summarizePeriod(
                data.slots,
                period.fromHour,
                period.toHour,
                period.verb
              );

              return (
                <View
                  key={period.id}
                  style={[styles.periodCard, isSm && styles.periodCardWide]}>
                  <View style={styles.periodHeader}>
                    <Text style={styles.periodTitle}>{period.title}</Text>
                    <AppIcon name={period.icon} size={20} color={Colors.primary} />
                  </View>
                  <Text
                    style={[
                      styles.periodOpen,
                      summary.openCount === 0 && styles.periodOpenEmpty,
                    ]}>
                    {summary.openText}
                  </Text>
                  <Text style={styles.periodDetail}>{summary.detail}</Text>
                </View>
              );
            })}
          </View>
        ) : status === 'error' ? (
          <View style={styles.stateBox}>
            <AppIcon name="error" size={24} color={Colors.error} />
            <Text style={styles.stateMessage}>{message}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={retry}
              hitSlop={8}
              style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
              <Text style={styles.retryLabel}>Try Again</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.stateBox}>
            <ActivityIndicator color={Colors.primary} />
            <Text style={styles.stateMessage}>Checking ground slot availability...</Text>
          </View>
        )}

        <View style={styles.viewAllRow}>
          <Pressable
            accessibilityRole="button"
            onPress={onViewAllSlotsPress}
            hitSlop={8}
            style={({ pressed }) => [styles.viewAllButton, pressed && styles.pressed]}>
            <Text style={styles.viewAllLabel}>View all 18 hourly slots</Text>
            <AppIcon name="arrowForward" size={18} color={Colors.primary} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: Layout.maxWidth,
    alignSelf: 'center',
    paddingVertical: 32,
  },
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    gap: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardHeader: {
    justifyContent: 'space-between',
    gap: 12,
  },
  headingBlock: {
    flexShrink: 1,
  },
  heading: {
    ...Typography.headlineSm,
    color: Colors.onSurface,
  },
  subheading: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  periodGrid: {
    gap: 16,
    alignItems: 'stretch',
  },
  periodCard: {
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.md,
    padding: 16,
    gap: 8,
  },
  periodCardWide: {
    flex: 1,
    minWidth: 0,
  },
  periodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  periodTitle: {
    ...Typography.labelMd,
    color: Colors.onSurface,
    flexShrink: 1,
  },
  periodOpen: {
    ...Typography.titleLg,
    color: Colors.slotAvailable,
    fontVariant: ['tabular-nums'],
  },
  periodOpenEmpty: {
    color: Colors.onSurfaceVariant,
  },
  periodDetail: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
  },
  stateBox: {
    minHeight: 152,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 16,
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
  retryLabel: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
  },
  viewAllRow: {
    alignItems: 'flex-end',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  viewAllLabel: {
    ...Typography.labelLg,
    color: Colors.primary,
  },
  pressed: {
    opacity: 0.6,
  },
});
