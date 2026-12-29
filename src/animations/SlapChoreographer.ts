import type { FighterAnimState, FighterPersonality } from './CharacterAnimationController';

export type SlapStyle =
  | 'normal'
  | 'ninja'
  | 'spaceLaunch'
  | 'elasticArm'
  | 'helicopter';

const SPECIAL_STYLES: Exclude<SlapStyle, 'normal'>[] = [
  'ninja',
  'spaceLaunch',
  'elasticArm',
  'helicopter',
];

export const SLAP_STYLE_ANIM_MAP: Record<SlapStyle, FighterAnimState> = {
  normal: 'slapSwing',
  ninja: 'ninjaSlap',
  spaceLaunch: 'spaceLaunchSlap',
  elasticArm: 'elasticArmSlap',
  helicopter: 'helicopterSlap',
};

export const SLAP_STYLE_IMPACT_PROGRESS: Record<SlapStyle, number> = {
  normal: 0.55,
  ninja: 0.72,
  spaceLaunch: 0.74,
  elasticArm: 0.52,
  helicopter: 0.62,
};

export const SLAP_STYLE_DURATION_SEC: Record<SlapStyle, number> = {
  normal: 0.9,
  ninja: 1.85,
  spaceLaunch: 2.15,
  elasticArm: 1.45,
  helicopter: 1.75,
};

/**
 * Selects a slap animation style based on slap power, personality,
 * special availability, and optional deterministic seed (for multiplayer sync).
 */
export function selectSlapAnimation(
  power: number,
  personality: FighterPersonality,
  specialAvailable = true,
  seed?: number,
): SlapStyle {
  if (!specialAvailable || power < 45) {
    return 'normal';
  }

  const rand =
    seed !== undefined
      ? Math.abs(Math.sin(seed * 91.3458)) % 1
      : Math.random();

  if (power >= 85) {
    if (personality === 'beast' && rand < 0.45) return 'spaceLaunch';
    if (personality === 'professor' && rand < 0.45) return 'elasticArm';
    return SPECIAL_STYLES[Math.floor(rand * SPECIAL_STYLES.length) % SPECIAL_STYLES.length];
  }

  if (rand < 0.55) {
    return SPECIAL_STYLES[Math.floor(rand * SPECIAL_STYLES.length) % SPECIAL_STYLES.length];
  }
  return 'normal';
}
