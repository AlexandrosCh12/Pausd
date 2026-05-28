import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { MoodEntry } from '../types';
import { addDays, todayDate } from '../utils/date';

interface MoodStore {
  entries: MoodEntry[];
  hydrated: boolean;
  setHydrated: (hydrated: boolean) => void;
  addEntry: (score: number, note?: string) => void;
  getEntriesForWeek: () => MoodEntry[];
  getTodayEntry: () => MoodEntry | null;
  deleteEntry: (id: string) => void;
}

export const useMoodStore = create<MoodStore>()(
  persist(
    (set, get) => ({
      entries: [],
      hydrated: false,
      setHydrated: (hydrated) => set({ hydrated }),
      addEntry: (score, note) => {
        const date = todayDate();
        const existing = get().entries.find((entry) => entry.date === date);
        const base: MoodEntry = {
          id: existing?.id ?? `${Date.now()}`,
          date,
          score,
          note: note ?? null,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          entries: [...state.entries.filter((entry) => entry.date !== date), base].sort((a, b) =>
            a.date.localeCompare(b.date),
          ),
        }));
      },
      getEntriesForWeek: () => {
        const today = new Date();
        const dates = Array.from({ length: 7 }).map((_, idx) => {
          const day = addDays(today, -(6 - idx));
          return day.toISOString().split('T')[0] ?? '';
        });
        return dates
          .map((date) => get().entries.find((entry) => entry.date === date))
          .filter((entry): entry is MoodEntry => Boolean(entry));
      },
      getTodayEntry: () => get().entries.find((entry) => entry.date === todayDate()) ?? null,
      deleteEntry: (id) => set((state) => ({ entries: state.entries.filter((entry) => entry.id !== id) })),
    }),
    {
      name: 'pausd-mood',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => state?.setHydrated(true),
    },
  ),
);
