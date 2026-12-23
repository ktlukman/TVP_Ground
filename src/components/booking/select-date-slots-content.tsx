import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { StatusPill } from '@/components/ui/status-pill';
import { Colors, Radius, Typography } from '@/constants/theme';
import { formatBookingTimeRange } from '@/lib/bookings';
import {
  addDaysToIsoDate,
  formatMonthYear,
  formatSlotDate,
  getDayOfMonthLabel,
  getMonthShortLabel,
  getWeekdayShortLabel,
  type DayAvailability,
  type SlotAvailability,
  type SlotStatus,
} from '@/lib/ground-availability';

const SLOT_GAP = 12;
const CALENDAR_DAY_COUNT = 7;
const CARD_SHADOW = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 2,
  elevation: 1,
} as const;

type SelectDateSlotsContentProps = {
  isSm: boolean;
  isLg: boolean;
  selectedDate: string;
  today: string;
  availabilityStatus: 'loading' | 'error' | 'ready';
  availabilityData: DayAvailability | null;
  availabilityMessage: string | null;
  selectedHour: number | null;
  onSelectDate: (date: string) => void;
  onSelectSlot: (startHour: number) => void;
  onRetry: () => void;
};

export function SelectDateSlotsContent({
  isSm,
  isLg,
  selectedDate,
  today,
  availabilityStatus,
  availabilityData,
  availabilityMessage,
  selectedHour,
  onSelectDate,
  onSelectSlot,
  onRetry,
}: SelectDateSlotsContentProps) {
  const [gridWidth, setGridWidth] = useState(0);
  const dates = Array.from({ length: CALENDAR_DAY_COUNT }, (_, index) =>
    addDaysToIsoDate(today, index)
  );
  const slots = availabilityData?.slots ?? [];
  const columns = isLg ? 4 : isSm ? 3 : 2;
  const slotWidth =
    gridWidth > 0 ? (gridWidth - SLOT_GAP * (columns - 1)) / columns : undefined;

  return (
    <>
      <View style={styles.headingBlock}>
        <Text style={styles.pageTitle}>Book Thiruvegappura Ground</Text>
        <Text style={styles.pageSubtitle}>
          Step 1: Choose a date • Step 2: Tap one green 1-hour slot (6:00 AM – 12:00
          AM)
        </Text>
      </View>

      <View style={styles.card} accessibilityLabel="Select booking date">
        <View style={styles.calendarHeader}>
          <View style={styles.calendarTitleRow}>
            <AppIcon name="calendarMonth" size={20} color={Colors.primary} />
            <Text style={styles.calendarTitle}>{formatMonthYear(selectedDate)}</Text>
          </View>
          <Text style={styles.selectedDateLabel}>{formatSlotDate(selectedDate)}</Text>
        </View>

        <View style={styles.calendarGrid}>
          <View style={styles.weekdayRow}>
            {dates.map((date) => (
              <Text key={date} style={styles.weekdayLabel}>
                {getWeekdayShortLabel(date)}
              </Text>
            ))}
          </View>

          <View style={styles.dateRow}>
            {dates.map((date) => (
              <DateButton
                key={date}
                date={date}
                isToday={date === today}
                isSelected={date === selectedDate}
                onPress={onSelectDate}
              />
            ))}
          </View>
        </View>
      </View>

      <View style={styles.legendCard} accessibilityLabel="Slot status legend">
        <Text style={styles.legendTitle}>Slot Legend:</Text>
        <StatusPill label="Available" tone="available" bordered />
        <StatusPill label="Already Booked" tone="booked" bordered />
        <StatusPill label="Unavailable" tone="unavailable" bordered />
        <StatusPill label="Selected" tone="selected" />
      </View>

      {availabilityStatus === 'loading' ? (
        <View style={styles.stateCard}>
          <ActivityIndicator color={Colors.primary} />
          <Text style={styles.stateMessage}>Checking ground slot availability...</Text>
        </View>
      ) : availabilityStatus === 'error' ? (
        <View style={styles.stateCard}>
          <AppIcon name="error" size={24} color={Colors.error} />
          <Text style={styles.stateMessage}>
            {availabilityMessage ??
              'Unable to load ground slot availability. Please try again.'}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onRetry}
            hitSlop={8}
            style={({ pressed }) => [styles.retryButton, pressed && styles.buttonPressed]}>
            <Text style={styles.retryButtonLabel}>Try Again</Text>
          </Pressable>
        </View>
      ) : slots.length === 0 ? (
        <View style={styles.stateCard}>
          <AppIcon name="eventBusy" size={24} color={Colors.onSurfaceVariant} />
          <Text style={styles.stateMessage}>
            No ground slots are available for this date.
          </Text>
        </View>
      ) : (
        <View style={styles.slotsSection} accessibilityLabel="Available one-hour time slots">
          <Text style={styles.slotsTitle}>
            All 18 Hourly Slots (6:00 AM – 12:00 AM)
          </Text>

          <View
            style={styles.slotsGrid}
            onLayout={(event) => {
              const nextWidth = event.nativeEvent.layout.width;
              if (nextWidth !== gridWidth) {
                setGridWidth(nextWidth);
              }
            }}>
            {slots.map((slot) => (
              <SlotCard
                key={slot.startHour}
                slot={slot}
                width={slotWidth}
                isSelected={slot.startHour === selectedHour}
                onSelect={onSelectSlot}
              />
            ))}
          </View>
        </View>
      )}
    </>
  );
}

function DateButton({
  date,
  isToday,
  isSelected,
  onPress,
}: {
  date: string;
  isToday: boolean;
  isSelected: boolean;
  onPress: (date: string) => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${formatSlotDate(date)}${isToday ? ', today' : ''}`}
      accessibilityState={{ selected: isSelected }}
      onPress={() => onPress(date)}
      style={({ pressed }) => [
        styles.dateButton,
        isSelected ? styles.dateButtonSelected : styles.dateButtonDefault,
        pressed && !isSelected && styles.dateButtonPressed,
      ]}>
      <Text style={[styles.dateNumber, isSelected && styles.dateTextSelected]}>
        {getDayOfMonthLabel(date)}
      </Text>
      <Text
        style={[styles.dateSubLabel, isSelected && styles.dateSubLabelSelected]}>
        {isToday ? 'Today' : getMonthShortLabel(date)}
      </Text>
    </Pressable>
  );
}

const SLOT_PRESENTATION: Record<
  SlotStatus,
  { label: string; icon: IconName }
> = {
  available: { label: 'Available', icon: 'checkCircle' },
  booked: { label: 'Booked', icon: 'block' },
  maintenance: { label: 'Maintenance', icon: 'build' },
  unavailable: { label: 'Unavailable', icon: 'doNotDisturbOn' },
  past: { label: 'Past', icon: 'doNotDisturbOn' },
};

function SlotCard({
  slot,
  width,
  isSelected,
  onSelect,
}: {
  slot: SlotAvailability;
  width: number | undefined;
  isSelected: boolean;
  onSelect: (startHour: number) => void;
}) {
  const isSelectable = slot.status === 'available';
  const isChosen = isSelectable && isSelected;
  const presentation = isChosen
    ? { label: 'Selected', icon: 'taskAlt' as IconName }
    : SLOT_PRESENTATION[slot.status];
  const timeLabel = formatBookingTimeRange(slot.startHour, 1);

  const isUnavailable =
    slot.status === 'maintenance' ||
    slot.status === 'unavailable' ||
    slot.status === 'past';

  const textColor = isChosen
    ? Colors.onPrimary
    : slot.status === 'available'
      ? Colors.onSlotAvailableBg
      : isUnavailable
        ? Colors.onSlotUnavailableBg
        : Colors.onSlotBookedBg;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${timeLabel}, ${presentation.label}`}
      accessibilityState={{
        disabled: !isSelectable,
        selected: isSelectable && isSelected,
      }}
      disabled={!isSelectable}
      onPress={() => onSelect(slot.startHour)}
      style={({ pressed }) => [
        styles.slotCard,
        { width: width ?? '48%' },
        isChosen
          ? styles.slotSelected
          : slot.status === 'available'
            ? styles.slotAvailable
            : slot.status === 'booked'
              ? styles.slotBooked
              : styles.slotUnavailable,
        pressed && isSelectable && !isChosen && styles.slotAvailablePressed,
      ]}>
      <Text style={[styles.slotTime, { color: textColor }]}>{timeLabel}</Text>
      <View style={styles.slotStatusRow}>
        <AppIcon name={presentation.icon} size={14} color={textColor} />
        <Text style={[styles.slotStatusLabel, { color: textColor }]}>
          {presentation.label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headingBlock: {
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
  card: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    padding: 20,
    gap: 16,
    ...CARD_SHADOW,
  },
  calendarHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  calendarTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  calendarTitle: {
    ...Typography.titleMd,
    color: Colors.onSurface,
  },
  selectedDateLabel: {
    ...Typography.labelMd,
    color: Colors.primary,
  },
  calendarGrid: {
    gap: 6,
  },
  weekdayRow: {
    flexDirection: 'row',
    gap: 6,
  },
  weekdayLabel: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
    flex: 1,
    textAlign: 'center',
    paddingVertical: 4,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dateButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  dateButtonDefault: {
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceContainerLow,
  },
  dateButtonSelected: {
    borderWidth: 2,
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  dateButtonPressed: {
    backgroundColor: Colors.primaryContainer,
  },
  dateNumber: {
    ...Typography.labelLg,
    color: Colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  dateTextSelected: {
    color: Colors.onPrimary,
  },
  dateSubLabel: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
  },
  dateSubLabelSelected: {
    color: Colors.onPrimary,
    opacity: 0.9,
  },
  legendCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.lg,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    ...CARD_SHADOW,
  },
  legendTitle: {
    ...Typography.labelMd,
    color: Colors.onSurface,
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
    gap: 8,
    ...CARD_SHADOW,
  },
  stateMessage: {
    ...Typography.labelLg,
    color: Colors.onSurface,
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
    marginTop: 4,
  },
  retryButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  slotsSection: {
    gap: 12,
  },
  slotsTitle: {
    ...Typography.titleLg,
    color: Colors.onSurface,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SLOT_GAP,
  },
  slotCard: {
    minHeight: 64,
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 6,
  },
  slotAvailable: {
    borderWidth: 2,
    borderColor: 'rgba(21, 128, 61, 0.5)',
    backgroundColor: Colors.slotAvailableBg,
  },
  slotAvailablePressed: {
    borderColor: Colors.slotAvailable,
  },
  slotSelected: {
    borderWidth: 2,
    borderColor: Colors.slotSelected,
    backgroundColor: Colors.slotSelected,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  slotBooked: {
    borderColor: 'rgba(220, 38, 38, 0.4)',
    backgroundColor: Colors.slotBookedBg,
  },
  slotUnavailable: {
    borderColor: Colors.outlineVariant,
    backgroundColor: Colors.slotUnavailableBg,
  },
  slotTime: {
    ...Typography.labelMd,
    fontVariant: ['tabular-nums'],
  },
  slotStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  slotStatusLabel: {
    ...Typography.labelSm,
  },
});
