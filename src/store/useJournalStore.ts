/**
 * Journal entry store with optional auto-delete expiry.
 * Persisted to AsyncStorage under `pausd-journal`.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { JournalEntry } from '../types';
import { todayDate } from '../utils/date';

interface JournalStore {
  entries: JournalEntry[];
  hydrated: boolean;
  setHydrated: (hydrated: boolean) => void;
  addEntry: (content: string, mood?: number | null, autoDeleteAt?: string | null) => void;
  deleteEntry: (id: string) => void;
  getRecentEntries: (limit: number) => JournalEntry[];
}

/** Removes entries past their autoDeleteAt timestamp. */
const cleanExpired = (entries: JournalEntry[]): JournalEntry[] => {
  const now = new Date().toISOString();
  return entries.filter((entry) => !entry.autoDeleteAt || entry.autoDeleteAt >= now);
};

export const useJournalStore = create<JournalStore>()(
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

      /** Appends a journal entry and purges expired rows. */
      addEntry: (
        content: string,
        mood: number | null = null,
        autoDeleteAt: string | null = null,
      ): void => {
        const entry: JournalEntry = {
          id: `${Date.now()}`,
          date: todayDate(),
          content,
          mood,
          autoDeleteAt,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ entries: [entry, ...cleanExpired(state.entries)] }));
      },

      /** Removes a journal entry by id. */
      deleteEntry: (id: string): void => {
        set((state) => ({ entries: state.entries.filter((entry) => entry.id !== id) }));
      },

      /** Returns the most recent non-expired entries up to limit. */
      getRecentEntries: (limit: number): JournalEntry[] => {
        return cleanExpired(get().entries).slice(0, limit);
      },
    }),
    {
      name: 'pausd-journal',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.entries = cleanExpired(state.entries);
        state.setHydrated(true);
      },
    },
  ),
);
