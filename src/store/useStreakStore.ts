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
      ...defaultState,
      hydrated: false,
      setHydrated: (hydrated) => set({ hydrated }),
      checkInToday: () => set((state) => calcCheckIn(state)),
      getBadges: () => get().earnedBadges,
    }),
    {
      name: 'pausd-streak',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => state?.setHydrated(true),
    },
  ),
);
