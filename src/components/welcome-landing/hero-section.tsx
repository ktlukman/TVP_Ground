import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { Colors, Layout, Radius, Typography } from '@/constants/theme';

const heroImage = require('@/assets/images/hero_ground.jpg');

type HeroSectionProps = {
  isSm: boolean;
  isLg: boolean;
  isAuthenticated: boolean;
  onBookSlotPress: () => void;
  onLoginPress: () => void;
  onLogoutPress: () => void;
};

export function HeroSection({
  isSm,
  isLg,
  isAuthenticated,
  onBookSlotPress,
  onLoginPress,
  onLogoutPress,
}: HeroSectionProps) {
  return (
    <View style={styles.section}>
      <View
        style={[
          styles.container,
          {
            paddingHorizontal: isSm ? Layout.pagePaddingSm : Layout.pagePadding,
            paddingVertical: isLg ? 48 : 32,
            flexDirection: isLg ? 'row' : 'column',
            alignItems: isLg ? 'center' : 'stretch',
          },
        ]}>
        <View style={[styles.copy, isLg && styles.column]}>
          <View style={styles.officialBadge}>
            <AppIcon name="verified" size={16} color={Colors.onPrimaryContainer} />
            <Text style={styles.officialBadgeText}>
              Official Panchayat Facility • 6:00 AM – 12:00 AM
            </Text>
          </View>

          <Text style={[isLg ? styles.displayLg : styles.displayLgMobile, styles.heroTitle]}>
            Book Your Ground, Play Your Game!
          </Text>

          <Text style={styles.heroBody}>
            Reserve one-hour football and cricket slots at Thiruvegappura Panchayat Ground online.
            Check real-time availability, pick your preferred hour, and confirm in seconds.
          </Text>

          <View
            style={[
              styles.buttonRow,
              {
                flexDirection: isSm ? 'row' : 'column',
                alignItems: isSm ? 'center' : 'stretch',
              },
            ]}>
            <Pressable
              accessibilityRole="button"
              onPress={onBookSlotPress}
              style={({ pressed }) => [styles.button, styles.primaryButton, pressed && styles.primaryButtonPressed]}>
              <AppIcon name="calendarAddOn" size={20} color={Colors.onPrimary} />
              <Text style={[styles.buttonLabel, { color: Colors.onPrimary }]}>Book a Slot</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={isAuthenticated ? onLogoutPress : onLoginPress}
              style={({ pressed }) => [
                styles.button,
                styles.secondaryButton,
                pressed && styles.secondaryButtonPressed,
              ]}>
              <AppIcon
                name={isAuthenticated ? 'logout' : 'login'}
                size={20}
                color={Colors.onPrimaryContainer}
              />
              <Text style={[styles.buttonLabel, { color: Colors.onPrimaryContainer }]}>
                {isAuthenticated ? 'Logout' : 'Login'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={[styles.visual, isLg && styles.column]}>
          <View style={styles.photoCardShadow}>
            <View style={styles.photoCard}>
              <Image
                source={heroImage}
                style={[styles.photo, { height: isSm ? 320 : 256 }]}
                contentFit="cover"
                transition={200}
                accessibilityLabel="Thiruvegappura Panchayat football and cricket turf ground in morning sunlight"
              />
              <View style={styles.photoMeta}>
                <View style={styles.locationRow}>
                  <AppIcon name="location" size={20} color={Colors.primary} />
                  <Text style={styles.locationText}>
                    Ward 4 Sports Complex, Thiruvegappura
                  </Text>
                </View>
                <View style={styles.openPill}>
                  <View style={styles.openDot} />
                  <Text style={styles.openText}>Open Now</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant,
  },
  container: {
    width: '100%',
    maxWidth: Layout.maxWidth,
    alignSelf: 'center',
    gap: 32,
  },
  column: {
    flex: 1,
    minWidth: 0,
  },
  copy: {
    gap: 20,
    justifyContent: 'center',
  },
  officialBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryContainer,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  officialBadgeText: {
    ...Typography.labelSm,
    color: Colors.onPrimaryContainer,
    flexShrink: 1,
  },
  displayLg: {
    ...Typography.displayLg,
    color: Colors.onSurface,
  },
  displayLgMobile: {
    ...Typography.displayLgMobile,
    color: Colors.onSurface,
  },
  heroTitle: {
    // Keeps the headline from stretching too wide on tablets.
    maxWidth: 560,
  },
  heroBody: {
    ...Typography.bodyLg,
    color: Colors.onSurfaceVariant,
    maxWidth: 560,
  },
  buttonRow: {
    gap: 12,
    paddingTop: 4,
  },
  button: {
    minHeight: 48,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  primaryButtonPressed: {
    backgroundColor: Colors.secondary,
  },
  secondaryButton: {
    backgroundColor: Colors.primaryContainer,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
  },
  secondaryButtonPressed: {
    backgroundColor: Colors.surfaceContainerHigh,
  },
  buttonLabel: {
    ...Typography.labelLg,
  },
  visual: {
    width: '100%',
  },
  photoCardShadow: {
    borderTopLeftRadius: Radius.full,
    borderTopRightRadius: Radius.full,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
    backgroundColor: Colors.surfaceContainerLowest,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  photoCard: {
    borderTopLeftRadius: Radius.full,
    borderTopRightRadius: Radius.full,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    backgroundColor: Colors.surfaceContainerLow,
  },
  photo: {
    width: '100%',
    backgroundColor: Colors.surfaceContainerLow,
  },
  photoMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: Colors.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  locationText: {
    ...Typography.labelMd,
    color: Colors.onSurface,
    flexShrink: 1,
  },
  openPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.slotAvailableBg,
    flexShrink: 0,
  },
  openDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.slotAvailable,
  },
  openText: {
    ...Typography.labelSm,
    color: Colors.onSlotAvailableBg,
  },
});
