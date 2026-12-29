export type FighterId = 'aj' | 'ch03' | 'ch43' | 'ty';

export interface FighterProfile {
  id: FighterId;
  name: string;
  tagline: string;
  personality: string;
  modelUrl: string;
  voiceType: 'beast' | 'professor';
}

export const FIGHTER_CATALOG: Record<FighterId, FighterProfile> = {
  aj: {
    id: 'aj',
    name: 'AJ',
    tagline: 'Agile Striker',
    personality:
      'Quick-footed brawler with lightning slaps, sharp dodges, and expressive reactions.',
    modelUrl: '/models/anim/Aj.glb',
    voiceType: 'professor',
  },
  ch03: {
    id: 'ch03',
    name: 'Michelle',
    tagline: 'Smooth Dancer',
    personality:
      'Stylish championship contender who turns every slap into a rhythmic knockout show.',
    modelUrl: '/models/anim/Ch03_nonPBR.glb',
    voiceType: 'professor',
  },
  ch43: {
    id: 'ch43',
    name: 'Vanguard',
    tagline: 'Heavyweight',
    personality:
      'Broad-shouldered powerhouse built for thunderous haymaker slaps and dramatic knockdowns.',
    modelUrl: '/models/anim/Ch43_nonPBR.glb',
    voiceType: 'beast',
  },
  ty: {
    id: 'ty',
    name: 'Ty',
    tagline: 'Street Brawler',
    personality:
      'Cool-headed competitor with flashy footwork, taunts, and a mean windup.',
    modelUrl: '/models/anim/Ty.glb',
    voiceType: 'beast',
  },
};

export const FIGHTER_LIST: readonly FighterProfile[] = [
  FIGHTER_CATALOG.aj,
  FIGHTER_CATALOG.ch03,
  FIGHTER_CATALOG.ch43,
  FIGHTER_CATALOG.ty,
];
