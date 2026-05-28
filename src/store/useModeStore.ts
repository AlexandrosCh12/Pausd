import { create } from 'zustand';

interface ModeStore {
  isCrisisMode: boolean;
  setCrisisMode: (val: boolean) => void;
}

export const useModeStore = create<ModeStore>((set) => ({
  isCrisisMode: true,
  setCrisisMode: (val) => set({ isCrisisMode: val }),
}));
