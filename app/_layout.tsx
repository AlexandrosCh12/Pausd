import React, { useEffect } from 'react';

import { useFonts, DMSans_400Regular, DMSans_600SemiBold } from '@expo-google-fonts/dm-sans';
import { Stack, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useUserStore, type UserStoreState } from '@/src/store/useUserStore';

SplashScreen.preventAutoHideAsync();

/** Root stack: fonts, persisted user hydration, and screen registration. */
export default function RootLayout(): React.JSX.Element | null {
  const [fontsLoaded] = useFonts({
    DMSans_400Regular,
    DMSans_600SemiBold,
  });

  const hydrated = useUserStore((s: UserStoreState) => s._hydrated);
  const segments = useSegments();

  // Hide splash once fonts and AsyncStorage rehydration are ready.
  useEffect(() => {
    if (fontsLoaded && hydrated) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, hydrated]);

  // Dev-only route segment logging.
  useEffect(() => {
    if (__DEV__) {
      console.log('Current segments:', segments);
    }
  }, [segments]);

  if (!fontsLoaded || !hydrated) return null;

  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="session" />
        <Stack.Screen name="completion" />
        <Stack.Screen
          name="morning-brief"
          options={{
            presentation: 'modal',
            animation: 'fade',
          }}
        />
        <Stack.Screen name="grounding" options={{ presentation: 'modal' }} />
        <Stack.Screen name="pre-event" />
        <Stack.Screen name="affirmation" />
        <Stack.Screen name="intention" />
        <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
