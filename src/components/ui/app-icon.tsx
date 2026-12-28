import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import type { StyleProp, ViewStyle } from 'react-native';

import { Colors } from '@/constants/theme';

const ICONS = {
  accountBalance: {
    ios: 'building.columns.fill',
    android: 'account_balance',
    web: 'account_balance',
  },
  add: { ios: 'plus', android: 'add', web: 'add' },
  adminPanelSettings: {
    ios: 'person.badge.key.fill',
    android: 'admin_panel_settings',
    web: 'admin_panel_settings',
  },
  arrowBack: { ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' },
  arrowForward: { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' },
  block: { ios: 'nosign', android: 'block', web: 'block' },
  build: { ios: 'wrench.and.screwdriver', android: 'build', web: 'build' },
  calendarAddOn: {
    ios: 'calendar.badge.plus',
    android: 'calendar_add_on',
    web: 'calendar_add_on',
  },
  calendarMonth: {
    ios: 'calendar',
    android: 'calendar_month',
    web: 'calendar_month',
  },
  call: { ios: 'phone.fill', android: 'call', web: 'call' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  checkCircle: {
    ios: 'checkmark.circle.fill',
    android: 'check_circle',
    web: 'check_circle',
  },
  chevronRight: {
    ios: 'chevron.right',
    android: 'chevron_right',
    web: 'chevron_right',
  },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  doNotDisturbOn: {
    ios: 'minus.circle.fill',
    android: 'do_not_disturb_on',
    web: 'do_not_disturb_on',
  },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  dashboard: { ios: 'square.grid.2x2.fill', android: 'dashboard', web: 'dashboard' },
  error: { ios: 'exclamationmark.circle.fill', android: 'error', web: 'error' },
  eventAvailable: {
    ios: 'calendar.badge.checkmark',
    android: 'event_available',
    web: 'event_available',
  },
  eventBusy: {
    ios: 'calendar.badge.exclamationmark',
    android: 'event_busy',
    web: 'event_busy',
  },
  eventNote: {
    ios: 'calendar',
    android: 'event_note',
    web: 'event_note',
  },
  history: { ios: 'clock.arrow.circlepath', android: 'history', web: 'history' },
  info: { ios: 'info.circle.fill', android: 'info', web: 'info' },
  lightMode: { ios: 'sun.max', android: 'light_mode', web: 'light_mode' },
  location: { ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' },
  lock: { ios: 'lock.fill', android: 'lock', web: 'lock' },
  lockReset: { ios: 'lock.rotation', android: 'lock_reset', web: 'lock_reset' },
  login: {
    ios: 'rectangle.portrait.and.arrow.right',
    android: 'login',
    web: 'login',
  },
  logout: {
    ios: 'rectangle.portrait.and.arrow.right',
    android: 'logout',
    web: 'logout',
  },
  mail: { ios: 'envelope.fill', android: 'mail', web: 'mail' },
  menu: { ios: 'line.3.horizontal', android: 'menu', web: 'menu' },
  nightsStay: { ios: 'moon.stars.fill', android: 'nights_stay', web: 'nights_stay' },
  pendingActions: {
    ios: 'hourglass',
    android: 'pending_actions',
    web: 'pending_actions',
  },
  person: { ios: 'person.fill', android: 'person', web: 'person' },
  schedule: { ios: 'clock.fill', android: 'schedule', web: 'schedule' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  settings: { ios: 'gearshape.fill', android: 'settings', web: 'settings' },
  soccer: { ios: 'soccerball', android: 'sports_soccer', web: 'sports_soccer' },
  stadium: { ios: 'sportscourt.fill', android: 'stadium', web: 'stadium' },
  sunny: { ios: 'sun.max.fill', android: 'wb_sunny', web: 'wb_sunny' },
  taskAlt: {
    ios: 'checkmark.circle.fill',
    android: 'task_alt',
    web: 'task_alt',
  },
  verified: { ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' },
  visibility: { ios: 'eye.fill', android: 'visibility', web: 'visibility' },
  visibilityOff: {
    ios: 'eye.slash.fill',
    android: 'visibility_off',
    web: 'visibility_off',
  },
} as const satisfies Record<
  string,
  { ios: SFSymbol; android: AndroidSymbol; web: AndroidSymbol }
>;

export type IconName = keyof typeof ICONS;

type AppIconProps = {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
};

export function AppIcon({
  name,
  size = 20,
  color = Colors.onSurface,
  style,
}: AppIconProps) {
  return (
    <SymbolView
      name={ICONS[name]}
      size={size}
      tintColor={color}
      style={style}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
