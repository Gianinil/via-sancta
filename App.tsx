import {
  CormorantGaramond_600SemiBold,
  CormorantGaramond_700Bold,
  useFonts as useCormorantFonts,
} from '@expo-google-fonts/cormorant-garamond';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_700Bold,
  useFonts as useInterFonts,
} from '@expo-google-fonts/inter';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BottomNav, rebuildStyles as rebuildComponentStyles, ScreenShell } from './src/components';
import { TabKey } from './src/data';
import {
  CommunityScreen,
  LearnScreen,
  OnboardingScreen,
  PathScreen,
  PrayScreen,
  rebuildStyles as rebuildScreenStyles,
  TodayScreen,
} from './src/screens';
import { loadOnboardingDone, loadThemePreference } from './src/storage';
import { applyColorScheme, colors, setSystemScheme, setThemePreference, useEffectiveScheme } from './src/theme';

export default function App() {
  const systemScheme = useColorScheme() === 'dark' ? 'dark' : 'light';

  // Feeds the OS setting into the theme store every render; the toggle
  // button (in PageHeader) can override it by calling setThemePreference,
  // which then takes precedence until toggled again.
  setSystemScheme(systemScheme);
  const scheme = useEffectiveScheme();

  useEffect(() => {
    loadThemePreference().then((pref) => {
      if (pref === 'light' || pref === 'dark') {
        setThemePreference(pref);
      }
    });
  }, []);

  // Runs during render, before children mount/re-render, so `colors` (a
  // shared mutable object) and the two module-level `styles` caches are
  // already in sync with `scheme` by the time any screen reads them. Cheap
  // to call on every render — it's a no-op unless the scheme actually
  // changed since last time.
  useMemo(() => {
    if (applyColorScheme(scheme)) {
      rebuildScreenStyles();
      rebuildComponentStyles();
    }
  }, [scheme]);

  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [onboardingChecked, setOnboardingChecked] = useState(false);
  const [interLoaded] = useInterFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_700Bold,
  });
  const [cormorantLoaded] = useCormorantFonts({
    CormorantGaramond_600SemiBold,
    CormorantGaramond_700Bold,
  });

  useEffect(() => {
    let active = true;

    loadOnboardingDone().then((done) => {
      if (active) {
        setHasOnboarded(done);
        setOnboardingChecked(true);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }

    const root = document.getElementById('root');
    document.documentElement.style.margin = '0';
    document.documentElement.style.width = '100%';
    document.documentElement.style.height = '100%';
    document.documentElement.style.minHeight = '100%';
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.backgroundColor = colors.canvas;
    document.body.style.margin = '0';
    document.body.style.width = '100%';
    document.body.style.height = '100%';
    document.body.style.minHeight = '100%';
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    document.body.style.backgroundColor = colors.canvas;

    if (root) {
      root.style.width = '100%';
      root.style.height = '100%';
      root.style.minHeight = '100vh';
      root.style.overflow = 'hidden';
      root.style.display = 'flex';
      root.style.backgroundColor = colors.canvas;
    }
  }, [scheme]);

  const Screen = useMemo(() => {
    switch (activeTab) {
      case 'pray':
        return PrayScreen;
      case 'path':
        return PathScreen;
      case 'learn':
        return LearnScreen;
      case 'community':
        return CommunityScreen;
      case 'today':
      default:
        return TodayScreen;
    }
  }, [activeTab]);

  if (!interLoaded || !cormorantLoaded || !onboardingChecked) {
    return (
      <SafeAreaProvider>
        <View style={[styles.loading, { backgroundColor: colors.canvas }]}>
          <ActivityIndicator color={colors.terracotta} />
        </View>
      </SafeAreaProvider>
    );
  }

  if (!hasOnboarded) {
    return (
      <SafeAreaProvider>
        <ScreenShell>
          <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
          <OnboardingScreen onFinish={() => setHasOnboarded(true)} />
        </ScreenShell>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <ScreenShell>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <Screen />
        <BottomNav activeTab={activeTab} onChange={setActiveTab} />
      </ScreenShell>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.canvas,
  },
});
