import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { Colors, Radius } from '@/constants/theme';

type CheckboxProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children: ReactNode;
  disabled?: boolean;
  align?: 'center' | 'flex-start';
  gap?: number;
  style?: StyleProp<ViewStyle>;
};

export function Checkbox({
  checked,
  onCheckedChange,
  children,
  disabled = false,
  align = 'center',
  gap = 10,
  style,
}: CheckboxProps) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      hitSlop={6}
      onPress={() => onCheckedChange(!checked)}
      style={[styles.row, { alignItems: align, gap }, disabled && styles.rowDisabled, style]}>
      <View
        style={[
          styles.box,
          align === 'flex-start' && styles.boxTopAligned,
          checked && styles.boxChecked,
        ]}>
        {checked ? <AppIcon name="check" size={14} color={Colors.onPrimary} /> : null}
      </View>
      <View style={styles.content}>{children}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  rowDisabled: {
    opacity: 0.6,
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.outline,
    backgroundColor: Colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  boxTopAligned: {
    marginTop: 2,
  },
  boxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  content: {
    flexShrink: 1,
  },
});
