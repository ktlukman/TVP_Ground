import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Typography } from '@/constants/theme';

export type PillTone =
  | 'available'
  | 'booked'
  | 'unavailable'
  | 'upcoming'
  | 'completed'
  | 'cancelled';

const TONES: Record<PillTone, { background: string; text: string; dot?: string }> = {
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
  upcoming: {
    background: Colors.successContainer,
    text: Colors.onSuccessContainer,
    dot: Colors.success,
  },
  completed: {
    background: Colors.surfaceContainer,
    text: Colors.onSurfaceVariant,
  },
  cancelled: {
    background: Colors.errorContainer,
    text: Colors.onErrorContainer,
  },
};

type StatusPillProps = {
  label: string;
  tone: PillTone;
  showDot?: boolean;
};

export function StatusPill({ label, tone, showDot = true }: StatusPillProps) {
  const palette = TONES[tone];

  return (
    <View style={[styles.pill, { backgroundColor: palette.background }]}>
      {showDot && palette.dot ? (
        <View style={[styles.dot, { backgroundColor: palette.dot }]} />
      ) : null}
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
    flexShrink: 0,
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
