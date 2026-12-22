import { StyleSheet, Text, View } from 'react-native';

import { Colors, Typography } from '@/constants/theme';

type AuthFooterProps = {
  prompt: string;
  linkLabel: string;
  onPress: () => void;
};

export function AuthFooter({ prompt, linkLabel, onPress }: AuthFooterProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.prompt}>
        {prompt}{' '}
        <Text style={styles.link} onPress={onPress} accessibilityRole="link">
          {linkLabel}
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.outlineVariant,
    alignItems: 'center',
  },
  prompt: {
    ...Typography.bodyMd,
    color: Colors.onSurfaceVariant,
    textAlign: 'center',
  },
  link: {
    ...Typography.labelLg,
    color: Colors.primary,
  },
});
