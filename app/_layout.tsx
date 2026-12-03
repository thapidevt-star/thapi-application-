import 'expo-dev-client'
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

import { AppLockGate } from '@/components/shared/AppLockGate';
import { PrivacyShield } from '@/components/shared/PrivacyShield';
import { LoadingOverlayHost } from '@/components/ui/LoadingOverlay';
import { ToastHost } from '@/components/ui/Toast';
import { fonts } from '@/constants/theme';
import { lowerPrivacyShieldOnTouch, useAppStateBlur } from '@/hooks/useAppStateBlur';
import { useTheme } from '@/hooks/useTheme';
import { queryClient } from '@/lib/query/client';
import { useSessionStore } from '@/store/session';

SplashScreen.preventAutoHideAsync().catch(() => {
});

try {
  SplashScreen.setOptions({ duration: 300, fade: true });
} catch {
}

const SPLASH_MAX_MS = 4_000;

function hideSplash(): void {
  SplashScreen.hideAsync().catch(() => {
  });
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [fonts.regular]: require('../assets/fonts/Figtree_400Regular.ttf'),
    [fonts.medium]: require('../assets/fonts/Figtree_500Medium.ttf'),
    [fonts.semibold]: require('../assets/fonts/Figtree_600SemiBold.ttf'),
    [fonts.bold]: require('../assets/fonts/Figtree_700Bold.ttf'),
  });

  const bootstrap = useSessionStore((state) => state.bootstrap);
  const [splashExpired, setSplashExpired] = useState(false);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSplashExpired(true);
      hideSplash();
    }, SPLASH_MAX_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!fontsLoaded && !fontError && !splashExpired) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <BottomSheetModalProvider>
            <ThemedShell />
          </BottomSheetModalProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}

function ThemedShell() {
  const theme = useTheme();
  const status = useSessionStore((state) => state.status);
  useAppStateBlur();

  useEffect(() => {
    if (status === 'loading') return;
    hideSplash();
  }, [status]);

  return (
    <View
      style={[styles.root, { backgroundColor: theme.colors.bg }]}
      onStartShouldSetResponderCapture={lowerPrivacyShieldOnTouch}
    >
      <StatusBar style={theme.scheme === 'dark' ? 'light' : 'dark'} />
      <AppLockGate>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.colors.bg },
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="index" options={{ animation: 'none' }} />
          <Stack.Screen name="(onboarding)" options={{ animation: 'fade' }} />
          <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        </Stack>
      </AppLockGate>
      <ToastHost />
      <LoadingOverlayHost />
      <PrivacyShield />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
