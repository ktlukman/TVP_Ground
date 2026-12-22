import { SymbolView, type AndroidSymbol, type SFSymbol } from 'expo-symbols';
import type { StyleProp, ViewStyle } from 'react-native';

import { Colors } from '@/constants/theme';

const ICONS = {
  accountBalance: {
    ios: 'building.columns.fill',
    android: 'account_balance',
    web: 'account_balance',
  },
  arrowForward: { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' },
  calendarAddOn: {
    ios: 'calendar.badge.plus',
    android: 'calendar_add_on',
    web: 'calendar_add_on',
  },
  eventBusy: {
    ios: 'calendar.badge.exclamationmark',
    android: 'event_busy',
    web: 'event_busy',
  },
  lightMode: { ios: 'sun.max', android: 'light_mode', web: 'light_mode' },
  location: { ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' },
  login: {
    ios: 'rectangle.portrait.and.arrow.right',
    android: 'login',
    web: 'login',
  },
  nightsStay: { ios: 'moon.stars.fill', android: 'nights_stay', web: 'nights_stay' },
  schedule: { ios: 'clock.fill', android: 'schedule', web: 'schedule' },
  soccer: { ios: 'soccerball', android: 'sports_soccer', web: 'sports_soccer' },
  stadium: { ios: 'sportscourt.fill', android: 'stadium', web: 'stadium' },
  sunny: { ios: 'sun.max.fill', android: 'wb_sunny', web: 'wb_sunny' },
  verified: { ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' },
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
