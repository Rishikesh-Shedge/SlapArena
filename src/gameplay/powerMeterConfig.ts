import {
  ALL_MOVES,
  type MoveType,
  SIGNATURE_MOVES,
} from '../animations/SignatureMoves';

export type { MoveType };
export type PowerZone = 'weak' | 'good' | 'huge' | 'max';

export interface PowerZoneDef {
  id: PowerZone;
  label: string;
  min: number;
  max: number;
  baseDamage: [number, number];
  color: string;
}

export const POWER_ZONES: PowerZoneDef[] = [
  { id: 'weak', label: 'Weak', min: 0, max: 36, baseDamage: [10, 15], color: '#64748b' },
  { id: 'good', label: 'Good', min: 36, max: 74, baseDamage: [20, 26], color: '#0ea5e9' },
  { id: 'huge', label: 'Huge', min: 74, max: 94, baseDamage: [28, 35], color: '#a855f7' },
  { id: 'max', label: 'MAX', min: 94, max: 100, baseDamage: [40, 48], color: '#facc15' },
];

export const MOVE_DURATION_SEC: Record<MoveType, number> = Object.fromEntries(
  ALL_MOVES.map((m) => [m, SIGNATURE_MOVES[m].durationSec]),
) as Record<MoveType, number>;

export const WIN_COIN_REWARD = 150;
export const LOSS_COIN_REWARD = 35;

export interface SlapEvaluation {
  zone: PowerZone;
  powerValue: number;
  damage: number;
  powerScore: number;
  comicWord: 'SLAP!' | 'SMACK!' | 'KA-POW!' | 'MEGA SLAP!';
  feedbackText: string;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function evaluatePower(meterValue: number): SlapEvaluation {
  const clamped = Math.max(0, Math.min(100, meterValue));
  const zoneDef =
    POWER_ZONES.find((z) => clamped >= z.min && clamped <= z.max) ??
    POWER_ZONES[POWER_ZONES.length - 1];

  const damage = randomInt(zoneDef.baseDamage[0], zoneDef.baseDamage[1]);
  const comicWord =
    zoneDef.id === 'max'
      ? 'MEGA SLAP!'
      : zoneDef.id === 'huge'
        ? 'KA-POW!'
        : zoneDef.id === 'good'
          ? 'SMACK!'
          : 'SLAP!';

  const feedbackText =
    zoneDef.id === 'max'
      ? 'MAX POWER!'
      : zoneDef.id === 'huge'
        ? 'HUGE HIT!'
        : zoneDef.id === 'good'
          ? 'NICE SLAP!'
          : 'WEAK SLAP!';

  const powerScore =
    zoneDef.id === 'max'
      ? 100
      : zoneDef.id === 'huge'
        ? 82
        : zoneDef.id === 'good'
          ? 58
          : 24;

  return {
    zone: zoneDef.id,
    powerValue: clamped,
    damage,
    powerScore,
    comicWord,
    feedbackText,
  };
}

export function pickNextMove(lastMove: MoveType | null, zone: PowerZone): MoveType {
  if (zone === 'max' && lastMove !== 'spaceMeteor') {
    return 'spaceMeteor';
  }
  const pool = ALL_MOVES.filter((m) => m !== lastMove);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getMeterSpeed(roundNumber: number): number {
  return Math.min(2.1, 0.92 + (roundNumber - 1) * 0.14);
}
