import { StyleSheet, Text, View } from 'react-native';

import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { Colors, Layout, Radius, Typography } from '@/constants/theme';

const FEATURES: readonly {
  icon: IconName;
  title: string;
  description: string;
}[] = [
  {
    icon: 'soccer',
    title: 'Football & Cricket Ready',
    description:
      'Well-maintained turf pitch suitable for 7s football matches and tennis-ball cricket practice.',
  },
  {
    icon: 'schedule',
    title: '1-Hour Fair Booking',
    description:
      'Open 6:00 AM to 12:00 AM daily. One active booking per slot ensures fair access for all residents.',
  },
  {
    icon: 'eventBusy',
    title: 'Easy 12-Hour Cancellation',
    description:
      'Plans changed? Cancel your booking up to 12 hours before start time so others can play.',
  },
];

type AboutSectionProps = {
  isSm: boolean;
  isMd: boolean;
};

export function AboutSection({ isSm, isMd }: AboutSectionProps) {
  return (
    <View
      style={[
        styles.container,
        { paddingHorizontal: isSm ? Layout.pagePaddingSm : Layout.pagePadding },
      ]}>
      <Text style={styles.heading}>About the Panchayat Ground</Text>

      <View style={[styles.grid, { flexDirection: isMd ? 'row' : 'column' }]}>
        {FEATURES.map((feature) => (
          <View key={feature.title} style={[styles.card, isMd && styles.cardWide]}>
            <View style={styles.iconBadge}>
              <AppIcon name={feature.icon} size={20} color={Colors.onPrimaryContainer} />
            </View>
            <Text style={styles.cardTitle}>{feature.title}</Text>
            <Text style={styles.cardBody}>{feature.description}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: Layout.maxWidth,
    alignSelf: 'center',
    paddingBottom: 48,
  },
  heading: {
    ...Typography.headlineSm,
    color: Colors.onSurface,
    marginBottom: 16,
  },
  grid: {
    gap: 16,
    alignItems: 'stretch',
  },
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    padding: 20,
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  cardWide: {
    flex: 1,
    minWidth: 0,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    ...Typography.titleMd,
    color: Colors.onSurface,
  },
  cardBody: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
  },
});
