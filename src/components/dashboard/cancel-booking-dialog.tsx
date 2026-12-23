import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Typography } from '@/constants/theme';
import { formatBookingTimeRange, type Booking } from '@/lib/bookings';
import { formatSlotDate } from '@/lib/ground-availability';

type CancelBookingDialogProps = {
  booking: Booking | null;
  errorMessage: string | null;
  isSubmitting: boolean;
  onDismiss: () => void;
  onConfirm: () => void;
};

export function CancelBookingDialog({
  booking,
  errorMessage,
  isSubmitting,
  onDismiss,
  onConfirm,
}: CancelBookingDialogProps) {
  const visible = booking !== null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
      statusBarTranslucent>
      <View style={styles.overlay}>
        <Pressable
          accessible={false}
          disabled={isSubmitting}
          onPress={onDismiss}
          style={styles.backdrop}
        />

        <View style={styles.card} accessibilityViewIsModal>
          <Text style={styles.title}>Cancel this booking?</Text>

          {booking ? (
            <>
              <View style={styles.summary}>
                <Text style={styles.summaryCode}>{booking.code}</Text>
                <Text style={styles.summaryTime}>
                  {formatBookingTimeRange(booking.startHour, booking.durationHours)}
                </Text>
                <Text style={styles.summaryDate}>{formatSlotDate(booking.slotDate)}</Text>
              </View>
              <Text style={styles.message}>
                This frees the slot for other players and cannot be undone.
              </Text>
            </>
          ) : null}

          {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Keep booking"
              disabled={isSubmitting}
              onPress={onDismiss}
              style={({ pressed }) => [styles.keepButton, pressed && styles.buttonPressed]}>
              <Text style={styles.keepButtonLabel}>Keep Booking</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Confirm cancellation"
              disabled={isSubmitting}
              onPress={onConfirm}
              style={({ pressed }) => [
                styles.confirmButton,
                pressed && styles.buttonPressed,
                isSubmitting && styles.buttonDisabled,
              ]}>
              {isSubmitting ? (
                <ActivityIndicator size="small" color={Colors.onErrorContainer} />
              ) : (
                <Text style={styles.confirmButtonLabel}>Cancel Booking</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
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
    maxWidth: 400,
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.xl,
    padding: 24,
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  title: {
    ...Typography.headlineSm,
    color: Colors.onSurface,
  },
  summary: {
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.md,
    padding: 12,
    gap: 2,
  },
  summaryCode: {
    ...Typography.monoMd,
    color: Colors.primary,
    fontVariant: ['tabular-nums'],
  },
  summaryTime: {
    ...Typography.titleMd,
    color: Colors.onSurface,
    fontVariant: ['tabular-nums'],
  },
  summaryDate: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  message: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  errorText: {
    ...Typography.labelMd,
    color: Colors.error,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 4,
  },
  keepButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    flexShrink: 1,
    paddingVertical: 10,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keepButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  confirmButton: {
    minHeight: 44,
    minWidth: 140,
    flexShrink: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.full,
    backgroundColor: Colors.errorContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onErrorContainer,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
});
