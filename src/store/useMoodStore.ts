/**
 * Mood entry store: daily check-ins with score and optional note.
 * Persisted to AsyncStorage under `pausd-mood`.
 */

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
      // ─── State ───────────────────────────────────────────────────────────
      entries: [],
      hydrated: false,

      // ─── Actions ─────────────────────────────────────────────────────────
      /** Marks store as rehydrated from AsyncStorage. */
      setHydrated: (hydrated: boolean): void => {
        set({ hydrated });
      },

      /** Adds or replaces today's mood entry (one per calendar day). */
      addEntry: (score: number, note?: string): void => {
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

      /** Returns mood entries for the last 7 calendar days (missing days omitted). */
      getEntriesForWeek: (): MoodEntry[] => {
        const today = new Date();
        const dates = Array.from({ length: 7 }).map((_, idx) => {
          const day = addDays(today, -(6 - idx));
          return day.toISOString().split('T')[0] ?? '';
        });
        return dates
          .map((date) => get().entries.find((entry) => entry.date === date))
          .filter((entry): entry is MoodEntry => Boolean(entry));
      },

      /** Returns today's mood entry, if any. */
      getTodayEntry: (): MoodEntry | null => {
        return get().entries.find((entry) => entry.date === todayDate()) ?? null;
      },

      /** Removes a mood entry by id. */
      deleteEntry: (id: string): void => {
        set((state) => ({ entries: state.entries.filter((entry) => entry.id !== id) }));
      },
    }),
    {
      name: 'pausd-mood',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => state?.setHydrated(true),
    },
  ),
);
