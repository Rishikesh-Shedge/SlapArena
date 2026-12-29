import { create } from 'zustand';

export type CrowdMood = 'idle' | 'gasp' | 'laugh' | 'cheer' | 'hype' | 'celebrate';

interface CrowdStoreState {
  mood: CrowdMood;
  frozen: boolean;
  setMood: (mood: CrowdMood, durationMs?: number) => void;
  setFrozen: (frozen: boolean) => void;
}

let decayTimer: number | null = null;

export const useCrowdStore = create<CrowdStoreState>((set) => ({
  mood: 'idle',
  frozen: false,
  setMood: (mood, durationMs = 2400) => {
    if (decayTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(decayTimer);
      decayTimer = null;
    }
    set({ mood });
    if (
      mood !== 'idle' &&
      mood !== 'celebrate' &&
      durationMs > 0 &&
      typeof window !== 'undefined'
    ) {
      decayTimer = window.setTimeout(() => {
        set({ mood: 'idle' });
        decayTimer = null;
      }, durationMs);
    }
  },
  setFrozen: (frozen) => set({ frozen }),
}));
