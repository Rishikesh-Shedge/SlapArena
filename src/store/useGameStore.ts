import { create } from 'zustand';

import type { FighterId } from '../characters/fighterCatalog';

export type { FighterId };

export type NavScreen =
  | 'home'
  | 'characters'
  | 'shop'
  | 'leaderboard'
  | 'rewards'
  | 'missions';

export type ActiveModal =
  | 'none'
  | 'bot'
  | 'quickMatch'
  | 'friendRoom'
  | 'settings';

export type BotDifficulty = 'easy' | 'medium' | 'hard' | 'expert';
export type GraphicsQuality = 'low' | 'medium' | 'high';

export interface GameSettings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  crowdVolume: number;
  muted: boolean;
  musicMuted: boolean;
  sfxMuted: boolean;
  crowdMuted: boolean;
  graphicsQuality: GraphicsQuality;
  cameraSensitivity: number;
}

const SETTINGS_STORAGE_KEY = 'slap-arena-settings';

const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 80,
  musicVolume: 70,
  sfxVolume: 85,
  crowdVolume: 75,
  muted: false,
  musicMuted: false,
  sfxMuted: false,
  crowdMuted: false,
  graphicsQuality: 'medium',
  cameraSensitivity: 1.0,
};

function loadPersistedSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function savePersistedSettings(settings: GameSettings) {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

interface GameStoreState {
  isPaused: boolean;
  rotationSpeed: number;
  activeScreen: NavScreen;
  activeModal: ActiveModal;
  selectedFighterId: FighterId;
  botDifficulty: BotDifficulty;
  settings: GameSettings;
  player: {
    username: string;
    avatar: string;
    level: number;
    xp: number;
    xpMax: number;
    coins: number;
    gems: number;
    slapPassTier: number;
  };
  playCount: number;
  incrementPlay: () => void;
  togglePause: () => void;
  setRotationSpeed: (speed: number) => void;
  addCoins: (amount: number) => void;
  setActiveScreen: (screen: NavScreen) => void;
  setActiveModal: (modal: ActiveModal) => void;
  setSelectedFighterId: (id: FighterId) => void;
  setBotDifficulty: (difficulty: BotDifficulty) => void;
  updateSettings: (partial: Partial<GameSettings>) => void;
  resetSettings: () => void;
}

export const useGameStore = create<GameStoreState>((set) => ({
  isPaused: false,
  rotationSpeed: 1.2,
  playCount: 0,
  activeScreen: 'home',
  activeModal: 'none',
  selectedFighterId: 'aj',
  botDifficulty: 'medium',
  settings: loadPersistedSettings(),
  player: {
    username: 'SlapChamp99',
    avatar: '🥊',
    level: 12,
    xp: 680,
    xpMax: 1000,
    coins: 2450,
    gems: 140,
    slapPassTier: 8,
  },
  incrementPlay: () => set((state) => ({ playCount: state.playCount + 1 })),
  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),
  setRotationSpeed: (rotationSpeed) => set({ rotationSpeed }),
  addCoins: (amount) =>
    set((state) => ({
      player: { ...state.player, coins: state.player.coins + amount },
    })),
  setActiveScreen: (activeScreen) => set({ activeScreen }),
  setActiveModal: (activeModal) => set({ activeModal }),
  setSelectedFighterId: (selectedFighterId) => set({ selectedFighterId }),
  setBotDifficulty: (botDifficulty) => set({ botDifficulty }),
  updateSettings: (partial) =>
    set((state) => {
      const next = { ...state.settings, ...partial };
      savePersistedSettings(next);
      return { settings: next };
    }),
  resetSettings: () =>
    set(() => {
      savePersistedSettings(DEFAULT_SETTINGS);
      return { settings: DEFAULT_SETTINGS };
    }),
}));
