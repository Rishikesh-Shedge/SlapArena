import { create } from 'zustand';
import type { MoveType } from '../gameplay/powerMeterConfig';

export type ShowcaseAction = MoveType | 'knockout';

interface ShowcaseState {
  activeAction: ShowcaseAction | null;
  triggerId: number;
  triggerAction: (action: ShowcaseAction) => void;
  clearAction: () => void;
}

export const useShowcaseStore = create<ShowcaseState>((set) => ({
  activeAction: null,
  triggerId: 0,
  triggerAction: (activeAction) =>
    set((s) => ({ activeAction, triggerId: s.triggerId + 1 })),
  clearAction: () => set({ activeAction: null }),
}));
