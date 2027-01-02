export type MoveType =
  | 'spaceMeteor'
  | 'timeSnap'
  | 'magicPortal'
  | 'shadowClones'
  | 'tornadoDrill'
  | 'humanSlingshot'
  | 'smoothDancer'
  | 'dragonSneeze';

export interface SignatureMoveDef {
  id: MoveType;
  label: string;
  durationSec: number;
  impactProgress: number;
}

export const SIGNATURE_MOVES: Record<MoveType, SignatureMoveDef> = {
  spaceMeteor: {
    id: 'spaceMeteor',
    label: 'Space Meteor',
    durationSec: 6.2,
    impactProgress: 0.72,
  },
  timeSnap: {
    id: 'timeSnap',
    label: 'Time Snap',
    durationSec: 5.8,
    impactProgress: 0.78,
  },
  magicPortal: {
    id: 'magicPortal',
    label: 'Magic Portal',
    durationSec: 5.2,
    impactProgress: 0.68,
  },
  shadowClones: {
    id: 'shadowClones',
    label: 'Shadow Clones',
    durationSec: 5.4,
    impactProgress: 0.74,
  },
  tornadoDrill: {
    id: 'tornadoDrill',
    label: 'Tornado Drill',
    durationSec: 5.2,
    impactProgress: 0.72,
  },
  humanSlingshot: {
    id: 'humanSlingshot',
    label: 'Human Slingshot',
    durationSec: 5.2,
    impactProgress: 0.68,
  },
  smoothDancer: {
    id: 'smoothDancer',
    label: 'Smooth Dancer',
    durationSec: 5.6,
    impactProgress: 0.76,
  },
  dragonSneeze: {
    id: 'dragonSneeze',
    label: 'Dragon Sneeze',
    durationSec: 4.8,
    impactProgress: 0.375,
  },
};

export const ALL_MOVES: MoveType[] = Object.keys(SIGNATURE_MOVES) as MoveType[];
