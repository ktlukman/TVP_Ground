import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Typography } from '@/constants/theme';

export type PillTone =
  | 'available'
  | 'booked'
  | 'unavailable'
  | 'selected'
  | 'upcoming'
  | 'pending'
  | 'completed'
  | 'cancelled';

const TONES: Record<
  PillTone,
  { background: string; text: string; dot?: string; border?: string }
> = {
  available: {
    background: Colors.slotAvailableBg,
    text: Colors.onSlotAvailableBg,
    dot: Colors.slotAvailable,
    border: 'rgba(21, 128, 61, 0.4)',
  },
  booked: {
    background: Colors.slotBookedBg,
    text: Colors.onSlotBookedBg,
    dot: Colors.slotBooked,
    border: 'rgba(220, 38, 38, 0.4)',
  },
  unavailable: {
    background: Colors.slotUnavailableBg,
    text: Colors.onSlotUnavailableBg,
    dot: Colors.slotUnavailable,
    border: Colors.outlineVariant,
  },
  selected: {
    background: Colors.slotSelected,
    text: Colors.onPrimary,
    dot: Colors.onPrimary,
  },
  upcoming: {
    background: Colors.successContainer,
    text: Colors.onSuccessContainer,
    dot: Colors.success,
  },
  pending: {
    background: Colors.warningContainer,
    text: Colors.onWarningContainer,
    dot: Colors.warning,
  },
  completed: {
    background: Colors.surfaceContainer,
    text: Colors.onSurfaceVariant,
  },
  cancelled: {
    background: Colors.errorContainer,
    text: Colors.onErrorContainer,
    dot: Colors.error,
  },
};

type StatusPillProps = {
  label: string;
  tone: PillTone;
  showDot?: boolean;
  bordered?: boolean;
};

export function StatusPill({
  label,
  tone,
  showDot = true,
  bordered = false,
}: StatusPillProps) {
  const palette = TONES[tone];

  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: palette.background },
        bordered && palette.border
          ? { borderWidth: 1, borderColor: palette.border }
          : null,
      ]}>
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
