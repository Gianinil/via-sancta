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
import { Redirect, Slot, usePathname } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { rebuildStyles as rebuildComponentStyles, ScreenShell } from '../src/components';
import { rebuildStyles as rebuildScreenStyles } from '../src/screens';
import { loadOnboardingDone, loadThemePreference } from '../src/storage';
import { applyColorScheme, colors, setSystemScheme, setThemePreference, useEffectiveScheme } from '../src/theme';

export default function RootLayout() {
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

  const [hasOnboarded, setHasOnboarded] = useState<boolean | null>(null);
  const pathname = usePathname();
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

  if (!interLoaded || !cormorantLoaded || hasOnboarded === null) {
    return (
      <SafeAreaProvider>
        <View style={[styles.loading, { backgroundColor: colors.canvas }]}>
          <ActivityIndicator color={colors.terracotta} />
        </View>
      </SafeAreaProvider>
    );
  }

  if (!hasOnboarded && pathname !== '/onboarding') {
    return <Redirect href="/onboarding" />;
  }

  return (
    <SafeAreaProvider>
      <ScreenShell>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <Slot />
      </ScreenShell>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
