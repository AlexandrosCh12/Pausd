/**
 * RootLayout — top-level Expo Router layout mounted once at app start.
 * Loads fonts, waits for persisted user store hydration, then registers all screens.
 */
import React, { useEffect } from 'react';

import { useFonts, DMSans_400Regular, DMSans_600SemiBold } from '@expo-google-fonts/dm-sans';
import { Stack, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useUserStore, type UserStoreState } from '@/src/store/useUserStore';
import {
  configureNotificationHandler,
  scheduleDailyReminder,
  scheduleStreakProtection,
} from '@/src/utils/notifications';

SplashScreen.preventAutoHideAsync();

/** Root stack: fonts, persisted user hydration, and screen registration. */
export default function RootLayout(): React.JSX.Element | null {
  const [fontsLoaded] = useFonts({
    DMSans_400Regular,
    DMSans_600SemiBold,
  });

  const hydrated = useUserStore((s: UserStoreState) => s._hydrated);
  const notificationsEnabled = useUserStore((s: UserStoreState) => s.notificationsEnabled);
  const reminderTime = useUserStore((s: UserStoreState) => s.reminderTime);
  const streakProtectionEnabled = useUserStore((s: UserStoreState) => s.streakProtectionEnabled);
  const segments = useSegments();

  // Hide splash once fonts and AsyncStorage rehydration are ready.
  useEffect(() => {
    if (fontsLoaded && hydrated) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, hydrated]);

  // Re-sync scheduled notifications with stored preferences once hydrated, so a
  // reinstall or an OS-level notification clear doesn't silently disable reminders.
  useEffect(() => {
    if (!hydrated) return;

    configureNotificationHandler();

    if (notificationsEnabled) {
      const [hour, minute] = reminderTime.split(':').map(Number);
      void scheduleDailyReminder(hour ?? 8, minute ?? 0);
    }

    if (streakProtectionEnabled) {
      void scheduleStreakProtection();
    }
  }, [hydrated, notificationsEnabled, reminderTime, streakProtectionEnabled]);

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
