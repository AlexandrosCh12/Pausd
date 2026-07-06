/**
 * UI mode store: crisis vs companion home (in-memory, not persisted).
 */

import { create } from 'zustand';

interface ModeStore {
  isCrisisMode: boolean;
  setCrisisMode: (val: boolean) => void;
}

export const useModeStore = create<ModeStore>((set) => ({
  isCrisisMode: false,

  /** Switches between crisis and companion home views. */
  setCrisisMode: (val: boolean): void => {
    set({ isCrisisMode: val });
  },
}));
