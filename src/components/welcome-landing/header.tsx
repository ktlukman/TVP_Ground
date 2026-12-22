import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { Colors, Layout, Radius, Typography } from '@/constants/theme';

type HeaderProps = {
  isSm: boolean;
  topInset: number;
  isAuthenticated: boolean;
  onLoginPress: () => void;
  onLogoutPress: () => void;
  onBookSlotPress: () => void;
};

export function Header({
  isSm,
  topInset,
  isAuthenticated,
  onLoginPress,
  onLogoutPress,
  onBookSlotPress,
}: HeaderProps) {
  return (
    <View style={[styles.shell, { paddingTop: topInset }]}>
      <View
        style={[
          styles.container,
          { paddingHorizontal: isSm ? Layout.pagePaddingSm : Layout.pagePadding },
        ]}>
        <View style={styles.brand}>
          <View style={styles.logo}>
            <AppIcon name="stadium" size={20} color={Colors.onPrimary} />
          </View>
          <View style={styles.brandCopy}>
            <Text style={styles.brandTitle} numberOfLines={1}>
              Thiruvegappura Panchayat
            </Text>
            <Text style={styles.brandSubtitle}>Ground Booking</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            onPress={isAuthenticated ? onLogoutPress : onLoginPress}
            style={({ pressed }) => [styles.loginButton, pressed && styles.loginButtonPressed]}>
            <Text style={styles.loginLabel}>{isAuthenticated ? 'Logout' : 'Login'}</Text>
          </Pressable>

          {isSm ? (
            <Pressable
              accessibilityRole="button"
              onPress={onBookSlotPress}
              style={({ pressed }) => [styles.bookButton, pressed && styles.bookButtonPressed]}>
              <Text style={styles.bookLabel}>Book a Slot</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant,
    zIndex: 10,
  },
  container: {
    width: '100%',
    maxWidth: Layout.maxWidth,
    alignSelf: 'center',
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
    minWidth: 0,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandCopy: {
    flexShrink: 1,
    minWidth: 0,
  },
  brandTitle: {
    ...Typography.titleMd,
    color: Colors.onSurface,
  },
  brandSubtitle: {
    ...Typography.labelSm,
    color: Colors.primary,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  loginButton: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginButtonPressed: {
    backgroundColor: Colors.surfaceContainerHigh,
  },
  loginLabel: {
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  bookButton: {
    minHeight: 44,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookButtonPressed: {
    backgroundColor: Colors.secondary,
  },
  bookLabel: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
  },
});
