import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { FormField } from '@/components/auth/form-field';
import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { Colors, Fonts, Radius, Typography } from '@/constants/theme';
import { blockMaintenanceSlot } from '@/lib/admin';
import { formatBookingTimeRange } from '@/lib/bookings';
import {
  addDaysToIsoDate,
  fetchDayAvailability,
  formatSlotDate,
  formatSlotDateShort,
  getDayOfMonthLabel,
  getMonthShortLabel,
  getTodayIstDate,
  getWeekdayShortLabel,
  type SlotAvailability,
  type SlotStatus,
} from '@/lib/ground-availability';

const DATE_DAY_COUNT = 7;
const SLOT_GAP = 8;

type LoadState =
  | { status: 'loading'; slots: SlotAvailability[]; message: null }
  | { status: 'error'; slots: SlotAvailability[]; message: string }
  | { status: 'ready'; slots: SlotAvailability[]; message: null };

const LOADING_STATE: LoadState = { status: 'loading', slots: [], message: null };

const SLOT_PRESENTATION: Record<SlotStatus, { label: string; icon: IconName }> = {
  available: { label: 'Available', icon: 'checkCircle' },
  booked: { label: 'Booked', icon: 'block' },
  maintenance: { label: 'Maintenance', icon: 'build' },
  unavailable: { label: 'Unavailable', icon: 'doNotDisturbOn' },
  past: { label: 'Past', icon: 'doNotDisturbOn' },
};

type MaintenanceModalProps = {
  visible: boolean;
  onDismiss: () => void;
  onBlocked: (message: string) => void;
};

export function MaintenanceModal(props: MaintenanceModalProps) {
  if (!props.visible) {
    return null;
  }

  return (
    <MaintenanceModalContent
      onDismiss={props.onDismiss}
      onBlocked={props.onBlocked}
    />
  );
}

function MaintenanceModalContent({
  onDismiss,
  onBlocked,
}: Pick<MaintenanceModalProps, 'onDismiss' | 'onBlocked'>) {
  const { height: windowHeight } = useWindowDimensions();
  const [today] = useState(getTodayIstDate);
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadState, setLoadState] = useState<LoadState>(LOADING_STATE);
  const [retryKey, setRetryKey] = useState(0);
  const [gridWidth, setGridWidth] = useState(0);

  useEffect(() => {
    let isActive = true;

    void fetchDayAvailability(selectedDate)
      .then((data) => {
        if (isActive) {
          setLoadState({ status: 'ready', slots: data.slots, message: null });
        }
      })
      .catch(() => {
        if (isActive) {
          setLoadState({
            status: 'error',
            slots: [],
            message: 'Unable to load slot availability for this date. Please try again.',
          });
        }
      });

    return () => {
      isActive = false;
    };
  }, [selectedDate, retryKey]);

  const dates = useMemo(
    () =>
      Array.from({ length: DATE_DAY_COUNT }, (_, index) =>
        addDaysToIsoDate(today, index)
      ),
    [today]
  );

  const selectedSlot =
    loadState.status === 'ready' && selectedHour !== null
      ? (loadState.slots.find(
          (slot) => slot.startHour === selectedHour && slot.status === 'available'
        ) ?? null)
      : null;

  const slotWidth =
    gridWidth > 0 ? (gridWidth - SLOT_GAP) / 2 : undefined;
  const cardMaxHeight = Math.min(windowHeight * 0.88, 760);

  const handleSelectDate = (date: string) => {
    if (isSubmitting || date === selectedDate) {
      return;
    }

    setSelectedDate(date);
    setSelectedHour(null);
    setErrorMessage(null);
    setLoadState(LOADING_STATE);
  };

  const handleRetry = () => {
    if (isSubmitting) {
      return;
    }

    setErrorMessage(null);
    setLoadState(LOADING_STATE);
    setRetryKey((current) => current + 1);
  };

  const handleDismiss = () => {
    if (isSubmitting) {
      return;
    }
    onDismiss();
  };

  const handleBlock = async () => {
    if (!selectedSlot || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const result = await blockMaintenanceSlot({
      slotDate: selectedDate,
      startHour: selectedSlot.startHour,
      note: note.trim() || null,
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.message);
      setSelectedHour(null);
      setLoadState(LOADING_STATE);
      setRetryKey((current) => current + 1);
      return;
    }

    const message = `Blocked ${formatBookingTimeRange(
      selectedSlot.startHour,
      1
    )} on ${formatSlotDateShort(selectedDate)} for ground maintenance.`;
    onBlocked(message);
  };

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={handleDismiss}
      statusBarTranslucent>
      <View style={styles.overlay}>
        <Pressable
          accessible={false}
          disabled={isSubmitting}
          onPress={handleDismiss}
          style={styles.backdrop}
        />

        <View
          style={[styles.card, { maxHeight: cardMaxHeight }]}
          accessibilityViewIsModal>
          <View style={styles.header}>
            <Text style={styles.title}>Block Maintenance Slot</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
              disabled={isSubmitting}
              hitSlop={8}
              onPress={handleDismiss}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.closeButtonPressed,
                isSubmitting && styles.buttonDisabled,
              ]}>
              <AppIcon name="close" size={18} color={Colors.onSurface} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Select Date</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.dateRow}>
                {dates.map((date) => (
                  <DateButton
                    key={date}
                    date={date}
                    isToday={date === today}
                    isSelected={date === selectedDate}
                    disabled={isSubmitting}
                    onPress={handleSelectDate}
                  />
                ))}
              </ScrollView>
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.slotHeader}>
                <Text style={styles.fieldLabel}>Select 1-Hour Slot</Text>
                <Text style={styles.selectedDateText}>
                  {formatSlotDateShort(selectedDate)}
                </Text>
              </View>

              {loadState.status === 'loading' ? (
                <View style={styles.slotState}>
                  <ActivityIndicator color={Colors.primary} />
                  <Text style={styles.slotStateText}>Checking slot availability…</Text>
                </View>
              ) : loadState.status === 'error' ? (
                <View style={styles.slotState}>
                  <AppIcon name="error" size={22} color={Colors.error} />
                  <Text style={styles.slotStateText}>{loadState.message}</Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={handleRetry}
                    style={({ pressed }) => [
                      styles.retryButton,
                      pressed && styles.buttonPressed,
                    ]}>
                    <Text style={styles.retryButtonLabel}>Try Again</Text>
                  </Pressable>
                </View>
              ) : loadState.slots.length === 0 ? (
                <View style={styles.slotState}>
                  <AppIcon name="eventBusy" size={22} color={Colors.onSurfaceVariant} />
                  <Text style={styles.slotStateText}>
                    No slots are listed for this date.
                  </Text>
                </View>
              ) : (
                <View
                  style={styles.slotsGrid}
                  onLayout={(event) => {
                    const nextWidth = event.nativeEvent.layout.width;
                    if (nextWidth !== gridWidth) {
                      setGridWidth(nextWidth);
                    }
                  }}>
                  {loadState.slots.map((slot) => (
                    <MaintenanceSlotButton
                      key={slot.startHour}
                      slot={slot}
                      width={slotWidth}
                      isSelected={
                        selectedHour === slot.startHour && slot.status === 'available'
                      }
                      disabled={isSubmitting}
                      onSelect={setSelectedHour}
                    />
                  ))}
                </View>
              )}
            </View>

            <FormField
              label="Maintenance Note (Optional)"
              icon="edit"
              value={note}
              onChangeText={setNote}
              placeholder="e.g. Ground maintenance or heavy rain"
              maxLength={200}
              editable={!isSubmitting}
              helperText={
                note.length > 0
                  ? `${note.length} / 200 characters`
                  : 'Shown to residents as the reason this slot is unavailable.'
              }
            />

            <Text style={styles.selectedSummary}>
              {selectedSlot
                ? `Selected: ${formatSlotDate(selectedDate)} • ${formatBookingTimeRange(
                    selectedSlot.startHour,
                    1
                  )}`
                : 'Choose an available green slot to block for maintenance.'}
            </Text>

            {errorMessage ? (
              <Text accessibilityRole="alert" style={styles.errorText}>
                {errorMessage}
              </Text>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close maintenance dialog"
              disabled={isSubmitting}
              onPress={handleDismiss}
              style={({ pressed }) => [
                styles.closeActionButton,
                pressed && styles.buttonPressed,
                isSubmitting && styles.buttonDisabled,
              ]}>
              <Text style={styles.closeActionLabel}>Close</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Block slot for maintenance"
              accessibilityState={{
                disabled: !selectedSlot || isSubmitting,
                busy: isSubmitting,
              }}
              disabled={!selectedSlot || isSubmitting}
              onPress={() => {
                void handleBlock();
              }}
              style={({ pressed }) => [
                styles.blockButton,
                pressed && selectedSlot && !isSubmitting && styles.blockButtonPressed,
                (!selectedSlot || isSubmitting) && styles.buttonDisabled,
              ]}>
              {isSubmitting ? (
                <ActivityIndicator size="small" color={Colors.onPrimary} />
              ) : (
                <AppIcon name="build" size={18} color={Colors.onPrimary} />
              )}
              <Text style={styles.blockButtonLabel}>Block Slot</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function DateButton({
  date,
  isToday,
  isSelected,
  disabled,
  onPress,
}: {
  date: string;
  isToday: boolean;
  isSelected: boolean;
  disabled: boolean;
  onPress: (date: string) => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${formatSlotDate(date)}${isToday ? ', today' : ''}`}
      accessibilityState={{ selected: isSelected, disabled }}
      disabled={disabled}
      onPress={() => onPress(date)}
      style={({ pressed }) => [
        styles.dateButton,
        isSelected ? styles.dateButtonSelected : styles.dateButtonDefault,
        pressed && !isSelected && styles.dateButtonPressed,
        disabled && styles.buttonDisabled,
      ]}>
      <Text style={[styles.dateWeekday, isSelected && styles.dateTextSelected]}>
        {getWeekdayShortLabel(date)}
      </Text>
      <Text style={[styles.dateNumber, isSelected && styles.dateTextSelected]}>
        {getDayOfMonthLabel(date)}
      </Text>
      <Text style={[styles.dateMonth, isSelected && styles.dateMonthSelected]}>
        {isToday ? 'Today' : getMonthShortLabel(date)}
      </Text>
    </Pressable>
  );
}

function MaintenanceSlotButton({
  slot,
  width,
  isSelected,
  disabled,
  onSelect,
}: {
  slot: SlotAvailability;
  width: number | undefined;
  isSelected: boolean;
  disabled: boolean;
  onSelect: (startHour: number) => void;
}) {
  const isSelectable = slot.status === 'available';
  const isChosen = isSelectable && isSelected;
  const presentation = isChosen
    ? { label: 'Selected', icon: 'taskAlt' as IconName }
    : SLOT_PRESENTATION[slot.status];
  const timeLabel = formatBookingTimeRange(slot.startHour, 1);

  const isMuted =
    slot.status === 'maintenance' ||
    slot.status === 'unavailable' ||
    slot.status === 'past';

  const textColor = isChosen
    ? Colors.onPrimary
    : slot.status === 'available'
      ? Colors.onSlotAvailableBg
      : isMuted
        ? Colors.onSlotUnavailableBg
        : Colors.onSlotBookedBg;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${timeLabel}, ${presentation.label}`}
      accessibilityState={{ disabled: !isSelectable || disabled, selected: isChosen }}
      disabled={!isSelectable || disabled}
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
        disabled && isSelectable && styles.buttonDisabled,
      ]}>
      <Text style={[styles.slotTime, { color: textColor }]}>{timeLabel}</Text>
      <View style={styles.slotStatusRow}>
        <AppIcon name={presentation.icon} size={13} color={textColor} />
        <Text style={[styles.slotStatusLabel, { color: textColor }]}>
          {presentation.label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 19, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 12,
  },
  title: {
    ...Typography.titleLg,
    color: Colors.onSurface,
    flexShrink: 1,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  closeButtonPressed: {
    backgroundColor: Colors.surfaceContainerHigh,
  },
  scroll: {
    flexShrink: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 16,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 2,
  },
  dateButton: {
    width: 54,
    minHeight: 64,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 1,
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
  dateWeekday: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
  },
  dateNumber: {
    ...Typography.labelLg,
    color: Colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  dateMonth: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
  },
  dateTextSelected: {
    color: Colors.onPrimary,
  },
  dateMonthSelected: {
    color: Colors.onPrimary,
    opacity: 0.9,
  },
  slotHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  selectedDateText: {
    ...Typography.labelSm,
    color: Colors.primary,
  },
  slotState: {
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceContainerLow,
    padding: 20,
    minHeight: 96,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  slotStateText: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SLOT_GAP,
  },
  slotCard: {
    minHeight: 52,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    gap: 3,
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
    ...Typography.labelSm,
    fontFamily: Fonts.labelSemiBold,
    fontVariant: ['tabular-nums'],
  },
  slotStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  slotStatusLabel: {
    ...Typography.labelSm,
    flexShrink: 1,
  },
  selectedSummary: {
    ...Typography.labelSm,
    color: Colors.primary,
  },
  errorText: {
    ...Typography.labelMd,
    color: Colors.error,
  },
  retryButton: {
    minHeight: 36,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
  },
  closeActionButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeActionLabel: {
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  blockButton: {
    minHeight: 44,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  blockButtonPressed: {
    backgroundColor: Colors.secondary,
  },
  blockButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
});
