import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Typography } from '@/constants/theme';

export type PillTone = 'available' | 'booked' | 'unavailable';

const TONES: Record<PillTone, { background: string; text: string; dot: string }> = {
  available: {
    background: Colors.slotAvailableBg,
    text: Colors.onSlotAvailableBg,
    dot: Colors.slotAvailable,
  },
  booked: {
    background: Colors.slotBookedBg,
    text: Colors.onSlotBookedBg,
    dot: Colors.slotBooked,
  },
  unavailable: {
    background: Colors.slotUnavailableBg,
    text: Colors.onSlotUnavailableBg,
    dot: Colors.slotUnavailable,
  },
};

type StatusPillProps = {
  label: string;
  tone: PillTone;
};

export function StatusPill({ label, tone }: StatusPillProps) {
  const palette = TONES[tone];

  return (
    <View style={[styles.pill, { backgroundColor: palette.background }]}>
      <View style={[styles.dot, { backgroundColor: palette.dot }]} />
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    ...Typography.labelSm,
  },
});
