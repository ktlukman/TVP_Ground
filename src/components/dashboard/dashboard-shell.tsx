import { useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon, type IconName } from '@/components/ui/app-icon';
import { Colors, Fonts, Layout, Radius, Typography } from '@/constants/theme';
import { useBreakpoints } from '@/hooks/use-breakpoints';
import type { UserProfile } from '@/lib/auth';
import { formatMobileNumber, getDisplayName, getInitials } from '@/lib/profile';

export type DashboardSection = 'dashboard' | 'book' | 'bookings' | 'history' | 'profile';

type NavItem = {
  section: DashboardSection;
  label: string;
  icon: IconName;
};

const NAV_ITEMS: readonly NavItem[] = [
  { section: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { section: 'book', label: 'Book a Slot', icon: 'calendarAddOn' },
  { section: 'bookings', label: 'My Bookings', icon: 'eventNote' },
  { section: 'history', label: 'Booking History', icon: 'history' },
  { section: 'profile', label: 'Profile', icon: 'person' },
];

const BOTTOM_NAV_ITEMS: readonly NavItem[] = [
  { section: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { section: 'book', label: 'Book Slot', icon: 'calendarAddOn' },
  { section: 'bookings', label: 'My Bookings', icon: 'eventNote' },
  { section: 'profile', label: 'Profile', icon: 'person' },
];

type HeaderAction = {
  label: string;
  icon: IconName;
  accessibilityLabel?: string;
  onPress: () => void;
};

type DashboardShellProps = {
  children: ReactNode;
  profile: UserProfile | null;
  activeSection?: DashboardSection;
  title?: string;
  headerIcon?: IconName;
  headerAction?: HeaderAction;
  onBackPress?: () => void;
  headerBadge?: string;
  bottomBar?: ReactNode;
  onHomePress: () => void;
  onNavigate: (section: DashboardSection) => void;
  onLogout: () => void | Promise<void>;
};

export function DashboardShell({
  children,
  profile,
  activeSection = 'dashboard',
  title = 'Dashboard',
  headerIcon,
  headerAction,
  onBackPress,
  headerBadge,
  bottomBar,
  onHomePress,
  onNavigate,
  onLogout,
}: DashboardShellProps) {
  const insets = useSafeAreaInsets();
  const { isLg } = useBreakpoints();
  const [menuOpen, setMenuOpen] = useState(false);

  const displayName = getDisplayName(profile);
  const initials = getInitials(displayName);
  const mobileLabel = profile?.mobile
    ? formatMobileNumber(profile.mobile)
    : (profile?.email ?? '');

  const handleNavigate = (section: DashboardSection) => {
    setMenuOpen(false);
    onNavigate(section);
  };

  const handleLogout = () => {
    setMenuOpen(false);
    void onLogout();
  };

  if (isLg) {
    return (
      <View style={styles.desktopLayout}>
        <View style={styles.sidebar}>
          <View style={styles.sidebarTop}>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Thiruvegappura Ground Booking home"
              onPress={onHomePress}
              style={styles.brand}>
              <View style={styles.brandLogo}>
                <AppIcon name="stadium" size={20} color={Colors.onPrimary} />
              </View>
              <View style={styles.brandCopy}>
                <Text style={styles.brandTitle} numberOfLines={1}>
                  Thiruvegappura
                </Text>
                <Text style={styles.brandSubtitle}>Ground Booking</Text>
              </View>
            </Pressable>

            <View style={styles.sidebarNav} accessibilityLabel="Sidebar navigation">
              {NAV_ITEMS.map((item) => {
                const isActive = item.section === activeSection;

                return (
                  <Pressable
                    key={item.section}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                    onPress={() => handleNavigate(item.section)}
                    style={({ pressed }) => [
                      styles.sidebarNavItem,
                      isActive && styles.sidebarNavItemActive,
                      pressed && !isActive && styles.sidebarNavItemPressed,
                    ]}>
                    <AppIcon
                      name={item.icon}
                      size={20}
                      color={isActive ? Colors.onPrimary : Colors.onSurfaceVariant}
                    />
                    <Text
                      style={[
                        styles.sidebarNavLabel,
                        isActive && styles.sidebarNavLabelActive,
                      ]}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.sidebarFooter}>
            <View style={styles.userRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
              <View style={styles.userCopy}>
                <Text style={styles.userName} numberOfLines={1}>
                  {displayName}
                </Text>
                {mobileLabel ? (
                  <Text style={styles.userMobile} numberOfLines={1}>
                    {mobileLabel}
                  </Text>
                ) : null}
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={handleLogout}
              style={({ pressed }) => [styles.logoutItem, pressed && styles.logoutItemPressed]}>
              <AppIcon name="logout" size={20} color={Colors.error} />
              <Text style={styles.logoutLabel}>Logout</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.desktopMainColumn}>
          <ScrollView
            style={styles.mainScroll}
            contentContainerStyle={[
              styles.mainContent,
              styles.desktopMainContent,
              { paddingBottom: (bottomBar ? 24 : 32) + insets.bottom },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <View style={styles.mainInner}>{children}</View>
          </ScrollView>
          {bottomBar}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.mobileLayout}>
      <View style={[styles.mobileTopBar, { paddingTop: insets.top }]}>
        <View style={styles.mobileTopBarInner}>
          {onBackPress ? (
            <View style={styles.mobileTitleRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Go back"
                onPress={onBackPress}
                style={({ pressed }) => [
                  styles.mobileBackButton,
                  pressed && styles.menuButtonPressed,
                ]}>
                <AppIcon name="arrowBack" size={20} color={Colors.onSurface} />
              </Pressable>
              <Text style={styles.mobileTitle} numberOfLines={1}>
                {title}
              </Text>
            </View>
          ) : (
            <View style={styles.mobileTitleRow}>
              <View style={styles.mobileLogo}>
                <AppIcon name={headerIcon ?? 'stadium'} size={18} color={Colors.onPrimary} />
              </View>
              <Text style={styles.mobileTitle} numberOfLines={1}>
                {title}
              </Text>
            </View>
          )}

          {headerAction ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={headerAction.accessibilityLabel ?? headerAction.label}
              onPress={headerAction.onPress}
              style={({ pressed }) => [
                styles.headerActionButton,
                pressed && styles.headerActionButtonPressed,
              ]}>
              <AppIcon name={headerAction.icon} size={18} color={Colors.onPrimary} />
              <Text style={styles.headerActionLabel}>{headerAction.label}</Text>
            </Pressable>
          ) : onBackPress ? (
            headerBadge ? (
              <View style={styles.headerBadge}>
                <Text style={styles.headerBadgeLabel}>{headerBadge}</Text>
              </View>
            ) : null
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open menu"
              onPress={() => setMenuOpen(true)}
              style={({ pressed }) => [
                styles.menuButton,
                pressed && styles.menuButtonPressed,
              ]}>
              <AppIcon name="menu" size={20} color={Colors.onSurface} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.mainScroll}
        contentContainerStyle={[
          styles.mainContent,
          styles.mobileMainContent,
          {
            paddingBottom: bottomBar
              ? 24 + insets.bottom
              : 24 + Layout.dashboardBottomNavHeight + insets.bottom,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.mainInner}>{children}</View>
      </ScrollView>

      {bottomBar}

      <View style={[styles.bottomNav, { paddingBottom: insets.bottom }]}>
        {BOTTOM_NAV_ITEMS.map((item) => {
          const isActive = item.section === activeSection;
          const color = isActive ? Colors.primary : Colors.onSurfaceVariant;

          return (
            <Pressable
              key={item.section}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              onPress={() => handleNavigate(item.section)}
              style={styles.bottomNavItem}>
              <AppIcon name={item.icon} size={20} color={color} />
              <Text style={[styles.bottomNavLabel, { color }]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}>
        <View style={styles.modalOverlay}>
          <Pressable
            accessible={false}
            onPress={() => setMenuOpen(false)}
            style={styles.modalBackdrop}
          />
          <View
            style={[
              styles.menuCard,
              { marginTop: insets.top, marginBottom: insets.bottom },
            ]}>
            <View style={styles.menuHeader}>
              <Text style={styles.menuTitle}>Menu</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close menu"
                onPress={() => setMenuOpen(false)}
                style={({ pressed }) => [
                  styles.menuCloseButton,
                  pressed && styles.menuButtonPressed,
                ]}>
                <AppIcon name="close" size={20} color={Colors.onSurface} />
              </Pressable>
            </View>

            <View style={styles.menuNav}>
              {NAV_ITEMS.map((item) => {
                const isActive = item.section === activeSection;

                return (
                  <Pressable
                    key={item.section}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                    onPress={() => handleNavigate(item.section)}
                    style={({ pressed }) => [
                      styles.menuNavItem,
                      isActive && styles.menuNavItemActive,
                      pressed && !isActive && styles.sidebarNavItemPressed,
                    ]}>
                    <AppIcon
                      name={item.icon}
                      size={20}
                      color={isActive ? Colors.onPrimaryContainer : Colors.onSurface}
                    />
                    <Text
                      style={[
                        styles.menuNavLabel,
                        isActive && styles.menuNavLabelActive,
                      ]}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}

              <Pressable
                accessibilityRole="button"
                onPress={handleLogout}
                style={({ pressed }) => [
                  styles.menuNavItem,
                  styles.menuLogoutItem,
                  pressed && styles.logoutItemPressed,
                ]}>
                <AppIcon name="logout" size={20} color={Colors.error} />
                <Text style={styles.logoutLabel}>Logout</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  desktopLayout: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.surface,
  },
  desktopMainColumn: {
    flex: 1,
    minWidth: 0,
  },
  sidebar: {
    width: Layout.dashboardSidebarWidth,
    alignSelf: 'stretch',
    backgroundColor: Colors.surfaceContainerLowest,
    borderRightWidth: 1,
    borderRightColor: Colors.outlineVariant,
    padding: 16,
    justifyContent: 'space-between',
  },
  sidebarTop: {
    gap: 24,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 8,
    paddingTop: 4,
  },
  brandLogo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  brandCopy: {
    minWidth: 0,
    flexShrink: 1,
  },
  brandTitle: {
    ...Typography.titleMd,
    color: Colors.onSurface,
    lineHeight: 20,
  },
  brandSubtitle: {
    ...Typography.labelSm,
    color: Colors.primary,
  },
  sidebarNav: {
    gap: 4,
  },
  sidebarNavItem: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sidebarNavItemActive: {
    backgroundColor: Colors.primary,
  },
  sidebarNavItemPressed: {
    backgroundColor: Colors.surfaceContainerLow,
  },
  sidebarNavLabel: {
    ...Typography.labelMd,
    color: Colors.onSurfaceVariant,
  },
  sidebarNavLabelActive: {
    color: Colors.onPrimary,
  },
  sidebarFooter: {
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
    paddingTop: 16,
    gap: 12,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 8,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: {
    ...Typography.labelMd,
    fontFamily: Fonts.headline,
    color: Colors.onPrimaryContainer,
  },
  userCopy: {
    minWidth: 0,
    flexShrink: 1,
  },
  userName: {
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  userMobile: {
    ...Typography.labelSm,
    color: Colors.onSurfaceVariant,
    fontVariant: ['tabular-nums'],
  },
  logoutItem: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoutItemPressed: {
    backgroundColor: Colors.errorContainer,
  },
  logoutLabel: {
    ...Typography.labelMd,
    color: Colors.error,
  },
  mainScroll: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  mainContent: {
    width: '100%',
    maxWidth: Layout.dashboardMaxWidth,
    alignSelf: 'center',
  },
  desktopMainContent: {
    paddingHorizontal: Layout.pagePaddingSm,
    paddingTop: 24,
  },
  mobileMainContent: {
    paddingHorizontal: Layout.pagePadding,
    paddingTop: 24,
  },
  mainInner: {
    width: '100%',
    gap: 24,
  },
  mobileLayout: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  mobileTopBar: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant,
    zIndex: 10,
  },
  mobileTopBarInner: {
    minHeight: Layout.dashboardTopBarHeight,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mobileTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
    minWidth: 0,
  },
  mobileBackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  mobileLogo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileTitle: {
    ...Typography.titleMd,
    color: Colors.onSurface,
    flexShrink: 1,
  },
  headerActionButton: {
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    flexShrink: 0,
  },
  headerActionButtonPressed: {
    backgroundColor: Colors.secondary,
  },
  headerActionLabel: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
  },
  headerBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryContainer,
    flexShrink: 0,
  },
  headerBadgeLabel: {
    ...Typography.labelSm,
    color: Colors.primary,
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuButtonPressed: {
    backgroundColor: Colors.surfaceContainerHigh,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
  },
  bottomNavItem: {
    minHeight: Layout.dashboardBottomNavHeight,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  bottomNavLabel: {
    ...Typography.labelSm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 19, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  menuCard: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.outlineVariant,
    borderRadius: Radius.xl,
    padding: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outlineVariant,
    marginBottom: 12,
  },
  menuTitle: {
    ...Typography.titleMd,
    color: Colors.onSurface,
  },
  menuCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuNav: {
    gap: 4,
  },
  menuNavItem: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuNavItemActive: {
    backgroundColor: Colors.primaryContainer,
  },
  menuNavLabel: {
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  menuNavLabelActive: {
    color: Colors.onPrimaryContainer,
  },
  menuLogoutItem: {
    marginTop: 8,
  },
});
