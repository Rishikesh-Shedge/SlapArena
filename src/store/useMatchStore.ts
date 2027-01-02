import { create } from 'zustand';
import {
  evaluatePower,
  LOSS_COIN_REWARD,
  type MoveType,
  pickNextMove,
  type PowerZone,
  type SlapEvaluation,
  WIN_COIN_REWARD,
} from '../gameplay/powerMeterConfig';
import { FIGHTER_CATALOG, type FighterId } from '../characters/fighterCatalog';
import { type BotDifficulty, useGameStore } from './useGameStore';

export type MatchPhase = 'power' | 'animating' | 'knockout' | 'gameover';
export type MatchMode = 'bot' | 'local';
export type ReactionTier = 'light' | 'medium' | 'heavy';

export interface FighterMatchState {
  id: FighterId;
  name: string;
  hp: number;
  maxHp: number;
}

export interface ActiveSlapInfo {
  attacker: 1 | 2;
  move: MoveType;
  evaluation: SlapEvaluation;
  reactionTier: ReactionTier;
  impactApplied: boolean;
}

export interface FeedbackBanner {
  text: string;
  comicWord: string;
  subtext: string;
  zone: PowerZone;
}

export interface MatchStats {
  startTimeMs: number;
  endTimeMs: number | null;
  totalSlaps: Record<1 | 2, number>;
  maxSlaps: Record<1 | 2, number>;
  totalDamage: Record<1 | 2, number>;
}

interface MatchStoreState {
  isInMatch: boolean;
  mode: MatchMode;
  botDifficulty: BotDifficulty;
  phase: MatchPhase;
  round: number;
  currentTurn: 1 | 2;
  lastMove: MoveType | null;
  fighters: Record<1 | 2, FighterMatchState>;
  activeSlap: ActiveSlapInfo | null;
  feedbackBanner: FeedbackBanner | null;
  winner: 1 | 2 | null;
  coinsAwarded: number;
  rewardClaimed: boolean;
  matchStats: MatchStats;
  startMatch: (
    player1Fighter: FighterId,
    mode: MatchMode,
    botDifficulty: BotDifficulty,
  ) => void;
  submitPower: (powerValue: number) => void;
  applySlapImpact: () => void;
  completeSlapAnimation: () => void;
  skipSlapAnimation: () => void;
  completeKnockoutSequence: () => void;
  exitMatch: () => void;
}

const FIGHTER_NAMES: Record<FighterId, string> = {
  professor: FIGHTER_CATALOG.professor.name,
  melon: FIGHTER_CATALOG.melon.name,
  tank: FIGHTER_CATALOG.tank.name,
  lefty: FIGHTER_CATALOG.lefty.name,
  granny: FIGHTER_CATALOG.granny.name,
  ninja: FIGHTER_CATALOG.ninja.name,
  aj: FIGHTER_CATALOG.aj.name,
  ch03: FIGHTER_CATALOG.ch03.name,
  ch43: FIGHTER_CATALOG.ch43.name,
  ty: FIGHTER_CATALOG.ty.name,
};

function getReactionTier(damage: number): ReactionTier {
  if (damage < 20) return 'light';
  if (damage < 32) return 'medium';
  return 'heavy';
}

function emptyStats(): MatchStats {
  return {
    startTimeMs: Date.now(),
    endTimeMs: null,
    totalSlaps: { 1: 0, 2: 0 },
    maxSlaps: { 1: 0, 2: 0 },
    totalDamage: { 1: 0, 2: 0 },
  };
}

export const useMatchStore = create<MatchStoreState>((set, get) => ({
  isInMatch: false,
  mode: 'bot',
  botDifficulty: 'medium',
  phase: 'power',
  round: 1,
  currentTurn: 1,
  lastMove: null,
  fighters: {
    1: { id: 'aj', name: FIGHTER_CATALOG.aj.name, hp: 100, maxHp: 100 },
    2: { id: 'ch43', name: FIGHTER_CATALOG.ch43.name, hp: 100, maxHp: 100 },
  },
  activeSlap: null,
  feedbackBanner: null,
  winner: null,
  coinsAwarded: 0,
  rewardClaimed: false,
  matchStats: emptyStats(),

  startMatch: (player1Fighter, mode, botDifficulty) => {
    const player2Fighter: FighterId =
      player1Fighter === 'ch43' ? 'aj' : 'ch43';
    const username = useGameStore.getState().player.username;

    set({
      isInMatch: true,
      mode,
      botDifficulty,
      phase: 'power',
      round: 1,
      currentTurn: 1,
      lastMove: null,
      fighters: {
        1: {
          id: player1Fighter,
          name: `${username} (${FIGHTER_NAMES[player1Fighter]})`,
          hp: 100,
          maxHp: 100,
        },
        2: {
          id: player2Fighter,
          name:
            mode === 'bot'
              ? `${FIGHTER_NAMES[player2Fighter]} (BOT)`
              : FIGHTER_NAMES[player2Fighter],
          hp: 100,
          maxHp: 100,
        },
      },
      activeSlap: null,
      feedbackBanner: null,
      winner: null,
      coinsAwarded: 0,
      rewardClaimed: false,
      matchStats: emptyStats(),
    });
  },

  submitPower: (powerValue) => {
    const state = get();
    if (!state.isInMatch || state.phase !== 'power') return;

    const evaluation = evaluatePower(powerValue);
    const move = pickNextMove(state.lastMove, evaluation.zone);

    set({
      phase: 'animating',
      lastMove: move,
      activeSlap: {
        attacker: state.currentTurn,
        move,
        evaluation,
        reactionTier: getReactionTier(evaluation.damage),
        impactApplied: false,
      },
      feedbackBanner: null,
    });
  },

  applySlapImpact: () => {
    const state = get();
    if (!state.activeSlap || state.activeSlap.impactApplied) return;

    const { attacker, evaluation } = state.activeSlap;
    const defender: 1 | 2 = attacker === 1 ? 2 : 1;

    const nextFighters = { ...state.fighters };
    const def = nextFighters[defender];
    nextFighters[defender] = {
      ...def,
      hp: Math.max(0, def.hp - evaluation.damage),
    };

    const nextStats: MatchStats = {
      ...state.matchStats,
      totalSlaps: { ...state.matchStats.totalSlaps },
      maxSlaps: { ...state.matchStats.maxSlaps },
      totalDamage: { ...state.matchStats.totalDamage },
    };
    nextStats.totalSlaps[attacker] += 1;
    if (evaluation.zone === 'max') nextStats.maxSlaps[attacker] += 1;
    nextStats.totalDamage[attacker] += evaluation.damage;

    set({
      fighters: nextFighters,
      matchStats: nextStats,
      activeSlap: { ...state.activeSlap, impactApplied: true },
      feedbackBanner: {
        text: evaluation.feedbackText,
        comicWord: evaluation.comicWord,
        subtext: `-${evaluation.damage} HP!`,
        zone: evaluation.zone,
      },
    });
  },

  completeSlapAnimation: () => {
    const state = get();
    if (!state.isInMatch || state.phase === 'knockout' || state.phase === 'gameover') {
      return;
    }

    const hp1 = state.fighters[1].hp;
    const hp2 = state.fighters[2].hp;

    if (hp1 <= 0 || hp2 <= 0) {
      const winner: 1 | 2 = hp1 <= 0 ? 2 : 1;
      set({
        phase: 'knockout',
        activeSlap: null,
        feedbackBanner: null,
        winner,
        matchStats: { ...state.matchStats, endTimeMs: Date.now() },
      });
      return;
    }

    const nextTurn: 1 | 2 = state.currentTurn === 1 ? 2 : 1;
    const nextRound = nextTurn === 1 ? state.round + 1 : state.round;

    set({
      phase: 'power',
      currentTurn: nextTurn,
      round: nextRound,
      activeSlap: null,
    });
  },

  skipSlapAnimation: () => {
    const state = get();
    if (!state.isInMatch || state.phase !== 'animating') return;
    if (state.activeSlap && !state.activeSlap.impactApplied) {
      get().applySlapImpact();
    }
    get().completeSlapAnimation();
  },

  completeKnockoutSequence: () => {
    const state = get();
    if (state.phase !== 'knockout') return;

    let awarded = state.coinsAwarded;
    if (!state.rewardClaimed && state.winner) {
      awarded = state.winner === 1 ? WIN_COIN_REWARD : LOSS_COIN_REWARD;
      useGameStore.getState().addCoins(awarded);
    }

    set({
      phase: 'gameover',
      coinsAwarded: awarded,
      rewardClaimed: true,
    });
  },

  exitMatch: () => {
    set({
      isInMatch: false,
      activeSlap: null,
      feedbackBanner: null,
      winner: null,
      phase: 'power',
    });
  },
}));
