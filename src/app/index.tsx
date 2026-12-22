import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AboutSection } from '@/components/welcome-landing/about-section';
import { AvailabilitySection } from '@/components/welcome-landing/availability-section';
import { Footer } from '@/components/welcome-landing/footer';
import { Header } from '@/components/welcome-landing/header';
import { HeroSection } from '@/components/welcome-landing/hero-section';
import { Colors } from '@/constants/theme';
import { useBreakpoints } from '@/hooks/use-breakpoints';

export default function WelcomeLandingScreen() {
  const insets = useSafeAreaInsets();
  const { isSm, isMd, isLg } = useBreakpoints();

  const showComingSoon = (title: string) => {
    Alert.alert(title, 'This flow will be added in a future update.');
  };

  return (
    <View style={styles.screen}>
      <Header
        isSm={isSm}
        topInset={insets.top}
        onLoginPress={() => showComingSoon('Login')}
        onBookSlotPress={() => showComingSoon('Book a Slot')}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <HeroSection
          isSm={isSm}
          isLg={isLg}
          onBookSlotPress={() => showComingSoon('Book a Slot')}
          onLoginPress={() => showComingSoon('Login')}
        />
        <AvailabilitySection
          isSm={isSm}
          onViewAllSlotsPress={() => showComingSoon('Select Date & Slots')}
        />
        <AboutSection isSm={isSm} isMd={isMd} />
        <Footer isSm={isSm} isMd={isMd} bottomInset={insets.bottom} />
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
