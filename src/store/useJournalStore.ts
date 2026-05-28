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

const cleanExpired = (entries: JournalEntry[]): JournalEntry[] => {
  const now = new Date().toISOString();
  return entries.filter((entry) => !entry.autoDeleteAt || entry.autoDeleteAt >= now);
};

export const useJournalStore = create<JournalStore>()(
  persist(
    (set, get) => ({
      entries: [],
      hydrated: false,
      setHydrated: (hydrated) => set({ hydrated }),
      addEntry: (content, mood = null, autoDeleteAt = null) => {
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
      deleteEntry: (id) => set((state) => ({ entries: state.entries.filter((entry) => entry.id !== id) })),
      getRecentEntries: (limit) => cleanExpired(get().entries).slice(0, limit),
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
