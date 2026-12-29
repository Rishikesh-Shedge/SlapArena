/**
 * Normalised animation clip library for Mixamo human rigs.
 *
 * Missing semantic keys (value is null — no matching FBX in public/models/mixamo/):
 *   - idle
 *   - idleAlt
 *   - hit        (light hit; Stumble Backwards is mapped to `stagger`, Shoulder Hit And Fall to `hitHeavy`)
 *   - fall       (covered by `hitHeavy`: Shoulder Hit And Fall.glb)
 *   - dodgeLeft  (Dodging Back.glb is mapped to `dodgeBack`)
 *   - dodgeRight (Dodging Back.glb is mapped to `dodgeBack`)
 *   - jump
 *   - land
 *   - block
 *   - point
 *   - laugh
 *
 * Root translation note (all 15 converted clips have a translation track on `mixamorig:Hips`
 * and will need in-place root-motion stripping before arena combat integration):
 *   walk, run, dodgeBack, windup, slap, slapHeavy, kick, hitHeavy, stagger, dizzy, ko, getUp, victory, taunt, rally
 */

export type SemanticClipKey =
  | 'idle'
  | 'idleAlt'
  | 'walk'
  | 'run'
  | 'dodgeBack'
  | 'windup'
  | 'slap'
  | 'slapHeavy'
  | 'kick'
  | 'hit'
  | 'hitHeavy'
  | 'stagger'
  | 'dizzy'
  | 'ko'
  | 'fall'
  | 'getUp'
  | 'victory'
  | 'taunt'
  | 'rally'
  | 'dodgeLeft'
  | 'dodgeRight'
  | 'jump'
  | 'land'
  | 'block'
  | 'point'
  | 'laugh';

export type ClipCategory = 'Movement' | 'Attacks' | 'Hits & KO' | 'Emotes & Victory';

export interface ClipLibraryEntry {
  file: string;
  clip: string;
  durationSec: number;
  hasRootTranslation: boolean;
  category: ClipCategory;
}

export const CLIP_LIBRARY: Record<SemanticClipKey, ClipLibraryEntry | null> = {
  idle: null,
  idleAlt: null,
  walk: {
    file: '/models/anim/Start Walking.glb',
    clip: 'mixamo.com',
    durationSec: 2.917,
    hasRootTranslation: true,
    category: 'Movement',
  },
  run: {
    file: '/models/anim/Running.glb',
    clip: 'mixamo.com',
    durationSec: 0.667,
    hasRootTranslation: true,
    category: 'Movement',
  },
  dodgeBack: {
    file: '/models/anim/Dodging Back.glb',
    clip: 'mixamo.com',
    durationSec: 2.667,
    hasRootTranslation: true,
    category: 'Movement',
  },
  windup: {
    file: '/models/anim/Threatening.glb',
    clip: 'mixamo.com',
    durationSec: 4.375,
    hasRootTranslation: true,
    category: 'Attacks',
  },
  slap: {
    file: '/models/anim/Punching.glb',
    clip: 'mixamo.com',
    durationSec: 1,
    hasRootTranslation: true,
    category: 'Attacks',
  },
  slapHeavy: {
    file: '/models/anim/Stable Sword Outward Slash.glb',
    clip: 'mixamo.com',
    durationSec: 2,
    hasRootTranslation: true,
    category: 'Attacks',
  },
  kick: {
    file: '/models/anim/Mma Kick.glb',
    clip: 'mixamo.com',
    durationSec: 1.667,
    hasRootTranslation: true,
    category: 'Attacks',
  },
  hit: null,
  hitHeavy: {
    file: '/models/anim/Shoulder Hit And Fall.glb',
    clip: 'mixamo.com',
    durationSec: 3.083,
    hasRootTranslation: true,
    category: 'Hits & KO',
  },
  stagger: {
    file: '/models/anim/Stumble Backwards.glb',
    clip: 'mixamo.com',
    durationSec: 3.333,
    hasRootTranslation: true,
    category: 'Hits & KO',
  },
  dizzy: {
    file: '/models/anim/Stunned.glb',
    clip: 'mixamo.com',
    durationSec: 2.125,
    hasRootTranslation: true,
    category: 'Hits & KO',
  },
  ko: {
    file: '/models/anim/Loser.glb',
    clip: 'mixamo.com',
    durationSec: 3.25,
    hasRootTranslation: true,
    category: 'Hits & KO',
  },
  fall: null,
  getUp: {
    file: '/models/anim/Getting Up.glb',
    clip: 'mixamo.com',
    durationSec: 2.667,
    hasRootTranslation: true,
    category: 'Hits & KO',
  },
  victory: {
    file: '/models/anim/Victory.glb',
    clip: 'mixamo.com',
    durationSec: 4.792,
    hasRootTranslation: true,
    category: 'Emotes & Victory',
  },
  taunt: {
    file: '/models/anim/Insult.glb',
    clip: 'mixamo.com',
    durationSec: 2.667,
    hasRootTranslation: true,
    category: 'Emotes & Victory',
  },
  rally: {
    file: '/models/anim/Rallying.glb',
    clip: 'mixamo.com',
    durationSec: 6.167,
    hasRootTranslation: true,
    category: 'Emotes & Victory',
  },
  dodgeLeft: null,
  dodgeRight: null,
  jump: null,
  land: null,
  block: null,
  point: null,
  laugh: null,
};

export const CLIP_CATEGORIES: readonly ClipCategory[] = [
  'Movement',
  'Attacks',
  'Hits & KO',
  'Emotes & Victory',
];
