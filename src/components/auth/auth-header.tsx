import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { Colors, Layout, Typography } from '@/constants/theme';

type AuthHeaderProps = {
  topInset: number;
};

export function AuthHeader({ topInset }: AuthHeaderProps) {
  const router = useRouter();

  const handleHomePress = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/');
  };

  return (
    <View style={[styles.shell, { paddingTop: topInset }]}>
      <View style={styles.container}>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Back to home"
          hitSlop={8}
          onPress={handleHomePress}
          style={styles.homeLink}>
          {({ pressed }) => (
            <>
              <AppIcon
                name="arrowBack"
                size={20}
                color={pressed ? Colors.primary : Colors.onSurface}
              />
              <Text style={[styles.homeLabel, pressed && styles.homeLabelPressed]}>Home</Text>
            </>
          )}
        </Pressable>

        <View style={styles.brand}>
          <View style={styles.logo}>
            <AppIcon name="stadium" size={16} color={Colors.onPrimary} />
          </View>
          <Text style={styles.brandTitle} numberOfLines={1}>
            Thiruvegappura Ground
          </Text>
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
    maxWidth: Layout.authHeaderMaxWidth,
    alignSelf: 'center',
    minHeight: 64,
    paddingHorizontal: Layout.pagePadding,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  homeLink: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  homeLabel: {
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  homeLabelPressed: {
    color: Colors.primary,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
    minWidth: 0,
  },
  logo: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    ...Typography.titleMd,
    color: Colors.onSurface,
    flexShrink: 1,
  },
});
