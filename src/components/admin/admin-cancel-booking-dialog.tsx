import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { Colors, Radius, Typography } from '@/constants/theme';
import type { AdminBooking } from '@/lib/admin';

type AdminCancelBookingDialogProps = {
  booking: AdminBooking | null;
  errorMessage: string | null;
  isSubmitting: boolean;
  onDismiss: () => void;
  onConfirm: (reason: string) => void;
};

export function AdminCancelBookingDialog(props: AdminCancelBookingDialogProps) {
  return (
    <AdminCancelBookingDialogContent
      key={props.booking?.id ?? 'closed'}
      {...props}
    />
  );
}

function AdminCancelBookingDialogContent({
  booking,
  errorMessage,
  isSubmitting,
  onDismiss,
  onConfirm,
}: AdminCancelBookingDialogProps) {
  const [reason, setReason] = useState('');
  const [focused, setFocused] = useState(false);
  const visible = booking !== null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={isSubmitting ? () => {} : onDismiss}
      statusBarTranslucent>
      <View style={styles.overlay}>
        <Pressable
          accessible={false}
          disabled={isSubmitting}
          onPress={onDismiss}
          style={styles.backdrop}
        />

        <View style={styles.card} accessibilityViewIsModal>
          <View style={styles.header}>
            <Text style={styles.title}>Cancel User Booking</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
              disabled={isSubmitting}
              hitSlop={8}
              onPress={onDismiss}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.closeButtonPressed,
                isSubmitting && styles.buttonDisabled,
              ]}>
              <AppIcon name="close" size={18} color={Colors.onSurface} />
            </Pressable>
          </View>

          <Text style={styles.description}>
            {booking
              ? `Cancel booking ${booking.code} for ${booking.residentName}? The slot will reopen for other residents.`
              : 'The slot will reopen for other residents.'}
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Reason for cancellation</Text>
            <View style={[styles.inputWrap, focused && styles.inputWrapFocused]}>
              <TextInput
                accessibilityLabel="Reason for cancellation"
                value={reason}
                onChangeText={setReason}
                placeholder="e.g. Ground maintenance or heavy rain"
                placeholderTextColor={Colors.outline}
                selectionColor={Colors.primary}
                maxLength={300}
                editable={!isSubmitting}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                style={styles.input}
              />
            </View>
          </View>

          {errorMessage ? (
            <Text accessibilityRole="alert" style={styles.errorText}>
              {errorMessage}
            </Text>
          ) : null}

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Keep booking"
              disabled={isSubmitting}
              onPress={onDismiss}
              style={({ pressed }) => [
                styles.keepButton,
                pressed && styles.buttonPressed,
                isSubmitting && styles.buttonDisabled,
              ]}>
              <Text style={styles.keepButtonLabel}>Keep Booking</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Confirm cancellation"
              accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
              disabled={isSubmitting}
              onPress={() => onConfirm(reason)}
              style={({ pressed }) => [
                styles.confirmButton,
                pressed && !isSubmitting && styles.confirmButtonPressed,
                isSubmitting && styles.buttonDisabled,
              ]}>
              {isSubmitting ? (
                <ActivityIndicator size="small" color={Colors.onError} />
              ) : null}
              <Text style={styles.confirmButtonLabel}>Confirm Cancel</Text>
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
    gap: 16,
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
  description: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
  },
  field: {
    gap: 6,
  },
  label: {
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  inputWrap: {
    justifyContent: 'center',
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.surfaceContainerLowest,
  },
  inputWrapFocused: {
    borderColor: Colors.primary,
    boxShadow: '0 0 0 2px rgba(20, 83, 45, 0.2)',
  },
  input: {
    width: '100%',
    minHeight: 46,
    paddingHorizontal: 14,
    paddingVertical: 10,
    ...Typography.bodyMd,
    color: Colors.onSurface,
  },
  errorText: {
    ...Typography.labelMd,
    color: Colors.error,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
    paddingTop: 4,
  },
  keepButton: {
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
  keepButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  confirmButton: {
    minHeight: 44,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: Radius.full,
    backgroundColor: Colors.error,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  confirmButtonPressed: {
    opacity: 0.85,
  },
  confirmButtonLabel: {
    ...Typography.labelMd,
    color: Colors.onError,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
});
