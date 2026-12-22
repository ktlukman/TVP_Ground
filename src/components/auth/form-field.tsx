import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { Colors, Radius, Typography } from '@/constants/theme';

type FormFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  icon: IconName;
  helperText?: string;
  togglePassword?: boolean;
};

export function FormField({
  label,
  icon,
  helperText,
  togglePassword = false,
  secureTextEntry,
  accessibilityLabel,
  onFocus,
  onBlur,
  ...inputProps
}: FormFieldProps) {
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isSecure = togglePassword ? !passwordVisible : secureTextEntry;

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputRow}>
        <View pointerEvents="none" style={styles.leadingIcon}>
          <AppIcon name={icon} size={20} color={Colors.onSurfaceVariant} />
        </View>

        <TextInput
          {...inputProps}
          accessibilityLabel={accessibilityLabel ?? label}
          secureTextEntry={isSecure}
          placeholderTextColor={Colors.outline}
          selectionColor={Colors.primary}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            togglePassword && styles.inputWithToggle,
            focused && styles.inputFocused,
          ]}
        />

        {togglePassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
            hitSlop={4}
            onPress={() => setPasswordVisible((visible) => !visible)}
            style={styles.toggleButton}>
            <AppIcon
              name={passwordVisible ? 'visibilityOff' : 'visibility'}
              size={20}
              color={Colors.onSurfaceVariant}
            />
          </Pressable>
        ) : null}
      </View>

      {helperText ? <Text style={styles.helperText}>{helperText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 6,
  },
  label: {
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  inputRow: {
    position: 'relative',
    justifyContent: 'center',
  },
  leadingIcon: {
    position: 'absolute',
    left: 14,
    top: 0,
    bottom: 0,
    width: 20,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  input: {
    minHeight: 48,
    paddingLeft: 44,
    paddingRight: 16,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceContainerLowest,
    ...Typography.bodyLg,
    color: Colors.onSurface,
  },
  inputWithToggle: {
    paddingRight: 48,
  },
  inputFocused: {
    borderColor: Colors.primary,
    boxShadow: '0 0 0 2px rgba(20, 83, 45, 0.2)',
  },
  toggleButton: {
    position: 'absolute',
    right: 8,
    top: 0,
    bottom: 0,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helperText: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
  },
});
