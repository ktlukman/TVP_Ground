import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { StatusPill } from '@/components/ui/status-pill';
import { Colors, Layout, Radius, Typography } from '@/constants/theme';

const PERIODS: readonly {
  title: string;
  icon: IconName;
  openText: string;
  detail: string;
}[] = [
  {
    title: 'Morning (6 AM – 12 PM)',
    icon: 'sunny',
    openText: '2 Slots Open',
    detail: '10:00 AM, 11:00 AM available',
  },
  {
    title: 'Afternoon (12 PM – 5 PM)',
    icon: 'lightMode',
    openText: '4 Slots Open',
    detail: '12:00 PM – 4:00 PM available',
  },
  {
    title: 'Evening (5 PM – 12 AM)',
    icon: 'nightsStay',
    openText: '4 Slots Open',
    detail: 'Floodlit 8:00 PM – 12:00 AM open',
  },
];

type AvailabilitySectionProps = {
  isSm: boolean;
  onViewAllSlotsPress: () => void;
};

export function AvailabilitySection({ isSm, onViewAllSlotsPress }: AvailabilitySectionProps) {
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
              Tue, 22 Dec 2026 • 1-hour slots from 6:00 AM to 12:00 AM
            </Text>
          </View>

          <View style={styles.pillRow}>
            <StatusPill label="10 Available" tone="available" />
            <StatusPill label="5 Booked" tone="booked" />
            <StatusPill label="3 Past" tone="unavailable" />
          </View>
        </View>

        <View style={[styles.periodGrid, { flexDirection: isSm ? 'row' : 'column' }]}>
          {PERIODS.map((period) => (
            <View key={period.title} style={[styles.periodCard, isSm && styles.periodCardWide]}>
              <View style={styles.periodHeader}>
                <Text style={styles.periodTitle}>{period.title}</Text>
                <AppIcon name={period.icon} size={20} color={Colors.primary} />
              </View>
              <Text style={styles.periodOpen}>{period.openText}</Text>
              <Text style={styles.periodDetail}>{period.detail}</Text>
            </View>
          ))}
        </View>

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
  periodDetail: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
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
