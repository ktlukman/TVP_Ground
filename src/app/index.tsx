import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AboutSection } from '@/components/welcome-landing/about-section';
import { AvailabilitySection } from '@/components/welcome-landing/availability-section';
import { Footer } from '@/components/welcome-landing/footer';
import { Header } from '@/components/welcome-landing/header';
import { HeroSection } from '@/components/welcome-landing/hero-section';
import { Colors } from '@/constants/theme';
import { useBreakpoints } from '@/hooks/use-breakpoints';
import { useAuth } from '@/providers/auth-provider';

export default function WelcomeLandingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isSm, isMd, isLg } = useBreakpoints();
  const { session, signOut } = useAuth();
  const isAuthenticated = Boolean(session);

  const handleLoginPress = () => {
    router.push('/login');
  };

  const handleBookSlotPress = () => {
    router.push(isAuthenticated ? '/select-date-slots' : '/login');
  };

  const handleLogoutPress = () => {
    void signOut();
  };

  return (
    <View style={styles.screen}>
      <Header
        isSm={isSm}
        topInset={insets.top}
        isAuthenticated={isAuthenticated}
        onLoginPress={handleLoginPress}
        onLogoutPress={handleLogoutPress}
        onBookSlotPress={handleBookSlotPress}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <HeroSection
          isSm={isSm}
          isLg={isLg}
          isAuthenticated={isAuthenticated}
          onBookSlotPress={handleBookSlotPress}
          onLoginPress={handleLoginPress}
          onLogoutPress={handleLogoutPress}
        />
        <AvailabilitySection
          isSm={isSm}
          onViewAllSlotsPress={handleBookSlotPress}
        />
        <AboutSection isSm={isSm} isMd={isMd} />
        <Footer
          isSm={isSm}
          isMd={isMd}
          bottomInset={insets.bottom}
          onAdminPress={() => router.push('/admin-login')}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  scrollView: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
