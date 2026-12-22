import { StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { Colors, Radius, Typography } from '@/constants/theme';

export type AuthNoticeTone = 'error' | 'info';

const PALETTE: Record<AuthNoticeTone, { background: string; foreground: string }> = {
  error: {
    background: Colors.errorContainer,
    foreground: Colors.onErrorContainer,
  },
  info: {
    background: Colors.primaryContainer,
    foreground: Colors.onPrimaryContainer,
  },
};

type AuthNoticeProps = {
  tone: AuthNoticeTone;
  message: string;
};

export function AuthNotice({ tone, message }: AuthNoticeProps) {
  const palette = PALETTE[tone];

  return (
    <View
      accessibilityRole={tone === 'error' ? 'alert' : 'text'}
      accessibilityLiveRegion={tone === 'error' ? 'assertive' : 'polite'}
      style={[styles.container, { backgroundColor: palette.background }]}>
      <AppIcon
        name={tone === 'error' ? 'error' : 'info'}
        size={18}
        color={palette.foreground}
      />
      <Text style={[styles.message, { color: palette.foreground }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: Radius.md,
  },
  message: {
    ...Typography.labelSm,
    flexShrink: 1,
  },
});
