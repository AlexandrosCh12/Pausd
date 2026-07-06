/**
 * User preferences store: mode, Pro unlock, notifications, and onboarding state.
 * Persisted to AsyncStorage under `pausd-user`.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Mode, UserPrefs } from '../types';

/** Coerces persisted or legacy values to boolean. */
function coerceBool(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return fallback;
}

/** Coerces persisted value to a valid Mode. */
function coerceMode(value: unknown, fallback: Mode): Mode {
  return value === 'teen' || value === 'adult' ? value : fallback;
}

export interface UserStoreState extends UserPrefs {
  _hydrated: boolean;
  setHydrated: () => void;
  setMode: (mode: Mode) => void;
  setUnlockedPro: (unlockedPro: boolean) => void;
  setReminderTime: (reminderTime: string) => void;
  toggleNotifications: () => void;
  toggleStreakProtection: () => void;
  completeOnboarding: () => void;
}

const defaults: UserPrefs = {
  mode: 'adult',
  reasons: [],
  unlockedPro: false,
  streakDays: 0,
  lastCheckInDate: null,
  notificationsEnabled: true,
  reminderTime: '08:00',
  streakProtectionEnabled: true,
  onboardingComplete: false,
};

export const useUserStore = create<UserStoreState>()(
  persist(
    (set) => ({
      ...defaults,
      _hydrated: false,

      /** Marks store as rehydrated from AsyncStorage. */
      setHydrated: (): void => {
        set({ _hydrated: true });
      },

      /** Sets adult or teen mode. */
      setMode: (mode: Mode): void => {
        set({ mode });
      },

      /** Unlocks or locks Pro features. */
      setUnlockedPro: (unlockedPro: boolean): void => {
        set({ unlockedPro });
      },

      /** Sets daily reminder time (HH:mm). */
      setReminderTime: (reminderTime: string): void => {
        set({ reminderTime });
      },

      /** Toggles daily notification reminders. */
      toggleNotifications: (): void => {
        set((state) => ({ notificationsEnabled: !state.notificationsEnabled }));
      },

      /** Toggles streak protection notifications. */
      toggleStreakProtection: (): void => {
        set((state) => ({ streakProtectionEnabled: !state.streakProtectionEnabled }));
      },

      /** Marks onboarding as complete. */
      completeOnboarding: (): void => {
        set({ onboardingComplete: true });
      },
    }),
    {
      name: 'pausd-user',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist plain preference data — omit hydration flag and action functions.
      partialize: (state) => ({
        mode: state.mode,
        reasons: state.reasons,
        unlockedPro: state.unlockedPro,
        streakDays: state.streakDays,
        lastCheckInDate: state.lastCheckInDate,
        notificationsEnabled: state.notificationsEnabled,
        reminderTime: state.reminderTime,
        streakProtectionEnabled: state.streakProtectionEnabled,
        onboardingComplete: state.onboardingComplete,
      }),
      // Defensively coerces each persisted field back to a valid type/shape before merging,
      // guarding against corrupted storage or legacy (pre-migration) persisted values.
      merge: (persisted, current) => {
        const p = persisted as Partial<UserPrefs> | undefined;
        if (!p || typeof p !== 'object') return current;
        return {
          ...current,
          mode: coerceMode(p.mode, current.mode),
          reasons: Array.isArray(p.reasons) ? p.reasons : current.reasons,
          unlockedPro: coerceBool(p.unlockedPro, current.unlockedPro),
          streakDays: typeof p.streakDays === 'number' ? p.streakDays : current.streakDays,
          lastCheckInDate: p.lastCheckInDate ?? current.lastCheckInDate,
          notificationsEnabled: coerceBool(p.notificationsEnabled, current.notificationsEnabled),
          reminderTime: typeof p.reminderTime === 'string' ? p.reminderTime : current.reminderTime,
          streakProtectionEnabled: coerceBool(
            p.streakProtectionEnabled,
            current.streakProtectionEnabled,
          ),
          onboardingComplete: coerceBool(p.onboardingComplete, current.onboardingComplete),
        };
      },
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);
