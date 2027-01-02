export type StylizedFighterId =
  | 'professor'
  | 'melon'
  | 'tank'
  | 'lefty'
  | 'granny'
  | 'ninja';

export type MixamoFighterId = 'aj' | 'ch03' | 'ch43' | 'ty';

export type FighterId = StylizedFighterId | MixamoFighterId;

export interface FighterProfile {
  id: FighterId;
  kind: 'stylized' | 'mixamo';
  name: string;
  tagline: string;
  personality: string;
  modelUrl?: string;
  voiceType: 'beast' | 'professor';
}

export const FIGHTER_CATALOG: Record<FighterId, FighterProfile> = {
  professor: {
    id: 'professor',
    kind: 'stylized',
    name: 'Professor Pip',
    tagline: 'Rocket Science',
    personality:
      'Nervous genius with round glasses, auburn swoop hair, and surprisingly unpredictable slaps.',
    voiceType: 'professor',
  },
  melon: {
    id: 'melon',
    kind: 'stylized',
    name: 'Melon Max',
    tagline: 'Tornado Head',
    personality:
      'Big-headed wildcard in a yellow tee and pink kicks who spins into dizzying slaps.',
    voiceType: 'professor',
  },
  tank: {
    id: 'tank',
    kind: 'stylized',
    name: 'Tiny Tank',
    tagline: 'Earthquake',
    personality:
      'Massive red powerhouse with a hilariously tiny head and fists the size of boulders.',
    voiceType: 'beast',
  },
  lefty: {
    id: 'lefty',
    kind: 'stylized',
    name: 'Lefty Lou',
    tagline: 'Helicopter',
    personality:
      'Cool cap-wearing slapper packing one absurdly giant teal arm and a thunderous right hook.',
    voiceType: 'beast',
  },
  granny: {
    id: 'granny',
    kind: 'stylized',
    name: 'Granny Noodle',
    tagline: 'Elastic Slap',
    personality:
      'Sweet grandma with lavender bun, round glasses, pink polka-dot dress, and noodle arms.',
    voiceType: 'professor',
  },
  ninja: {
    id: 'ninja',
    kind: 'stylized',
    name: 'Ninja Nani',
    tagline: 'Shadow Flip',
    personality:
      'Stealthy pink-headband warrior with crossed straps and lightning-fast aerial slaps.',
    voiceType: 'professor',
  },
  aj: {
    id: 'aj',
    kind: 'mixamo',
    name: 'AJ',
    tagline: 'Agile Striker',
    personality:
      'Quick-footed Mixamo brawler with lightning slaps, sharp dodges, and expressive reactions.',
    modelUrl: '/models/anim/Aj.glb',
    voiceType: 'professor',
  },
  ch03: {
    id: 'ch03',
    kind: 'mixamo',
    name: 'Michelle',
    tagline: 'Smooth Dancer',
    personality:
      'Stylish Mixamo contender who turns every slap into a rhythmic knockout show.',
    modelUrl: '/models/anim/Ch03_nonPBR.glb',
    voiceType: 'professor',
  },
  ch43: {
    id: 'ch43',
    kind: 'mixamo',
    name: 'Vanguard',
    tagline: 'Heavyweight',
    personality:
      'Broad-shouldered Mixamo powerhouse built for thunderous haymaker slaps.',
    modelUrl: '/models/anim/Ch43_nonPBR.glb',
    voiceType: 'beast',
  },
  ty: {
    id: 'ty',
    kind: 'mixamo',
    name: 'Ty',
    tagline: 'Street Brawler',
    personality:
      'Cool-headed Mixamo competitor with flashy footwork, taunts, and a mean windup.',
    modelUrl: '/models/anim/Ty.glb',
    voiceType: 'beast',
  },
};

export const FIGHTER_LIST: readonly FighterProfile[] = [
  FIGHTER_CATALOG.professor,
  FIGHTER_CATALOG.melon,
  FIGHTER_CATALOG.tank,
  FIGHTER_CATALOG.lefty,
  FIGHTER_CATALOG.granny,
  FIGHTER_CATALOG.ninja,
  FIGHTER_CATALOG.aj,
  FIGHTER_CATALOG.ch03,
  FIGHTER_CATALOG.ch43,
  FIGHTER_CATALOG.ty,
];
