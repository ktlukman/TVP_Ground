import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { Colors, Layout, Typography } from '@/constants/theme';

type FooterProps = {
  isSm: boolean;
  isMd: boolean;
  bottomInset: number;
  onAdminPress?: () => void;
};

export function Footer({ isSm, isMd, bottomInset, onAdminPress }: FooterProps) {
  return (
    <View style={styles.shell}>
      <View
        style={[
          styles.container,
          {
            paddingHorizontal: isSm ? Layout.pagePaddingSm : Layout.pagePadding,
            paddingBottom: 32 + bottomInset,
            flexDirection: isMd ? 'row' : 'column',
          },
        ]}>
        <View style={[styles.column, isMd && styles.columnWide]}>
          <View style={styles.brandRow}>
            <AppIcon name="accountBalance" size={20} color={Colors.onPrimary} />
            <Text style={styles.brandTitle}>Thiruvegappura Grama Panchayat</Text>
          </View>
          <Text style={styles.bodyMuted}>
            Panchayat Office Road, Thiruvegappura, Palakkad District, Kerala – 679304
          </Text>
        </View>

        <View style={[styles.column, isMd && styles.columnWide]}>
          <Text style={styles.label}>Ground Caretaker &amp; Support</Text>
          <Text style={styles.bodyMuted}>Phone: +91 466 226 4120</Text>
          <Text style={styles.bodyMuted}>Email: ground@thiruvegappurapanchayat.in</Text>
        </View>

        <View style={[styles.column, isMd && styles.columnWide]}>
          <Text style={styles.label}>Ground Operating Hours</Text>
          <Text style={styles.bodyMuted}>Daily: 6:00 AM – 12:00 AM</Text>
          <Text style={styles.copyright}>
            © 2026 Thiruvegappura Panchayat. All rights reserved.
          </Text>
          {onAdminPress ? (
            <Pressable
              accessibilityRole="link"
              onPress={onAdminPress}
              style={({ pressed }) => [
                styles.adminLink,
                pressed && styles.adminLinkPressed,
              ]}>
              <AppIcon
                name="adminPanelSettings"
                size={16}
                color={Colors.onPrimary}
              />
              <Text style={styles.adminLinkLabel}>Admin Portal Login</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    backgroundColor: Colors.primary,
    marginTop: 'auto',
  },
  container: {
    width: '100%',
    maxWidth: Layout.maxWidth,
    alignSelf: 'center',
    paddingTop: 32,
    gap: 24,
    alignItems: 'stretch',
  },
  column: {
    gap: 8,
  },
  columnWide: {
    flex: 1,
    minWidth: 0,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandTitle: {
    ...Typography.titleMd,
    color: Colors.onPrimary,
    flexShrink: 1,
  },
  label: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
  },
  bodyMuted: {
    ...Typography.bodyMd,
    color: Colors.onPrimary,
    opacity: 0.9,
  },
  copyright: {
    ...Typography.labelSm,
    color: Colors.onPrimary,
    opacity: 0.8,
  },
  adminLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginTop: 4,
    paddingVertical: 2,
  },
  adminLinkPressed: {
    opacity: 0.7,
  },
  adminLinkLabel: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
  },
});
