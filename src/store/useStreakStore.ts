/**
 * Streak store: consecutive-day activity and milestone badges.
 * Persisted to AsyncStorage under `pausd-streak`.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { StreakData } from '../types';
import { checkInToday as calcCheckIn } from '../utils/streak';

interface StreakStore extends StreakData {
  hydrated: boolean;
  setHydrated: (hydrated: boolean) => void;
  checkInToday: () => void;
  getBadges: () => string[];
}

const defaultState: StreakData = {
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: null,
  earnedBadges: [],
};

export const useStreakStore = create<StreakStore>()(
  persist(
    (set, get) => ({
      // ─── State ───────────────────────────────────────────────────────────
      ...defaultState,
      hydrated: false,

      // ─── Actions ─────────────────────────────────────────────────────────
      /** Marks store as rehydrated from AsyncStorage. */
      setHydrated: (hydrated: boolean): void => {
        set({ hydrated });
      },

      /** Records activity for today and updates streak / badges. */
      checkInToday: (): void => {
        set((state) => calcCheckIn(state));
      },

      /** Returns earned milestone badge labels. */
      getBadges: (): string[] => {
        return get().earnedBadges;
      },
    }),
    {
      name: 'pausd-streak',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => state?.setHydrated(true),
    },
  ),
);
