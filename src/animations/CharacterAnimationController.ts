import type { Group } from 'three';

export type FighterPersonality = 'beast' | 'professor';

export type FighterAnimState =
  | 'idle'
  | 'lookAtOpponent'
  | 'funnyMove'
  | 'armStretch'
  | 'slapPrep'
  | 'slapSwing'
  | 'slapRecover'
  | 'ninjaSlap'
  | 'spaceLaunchSlap'
  | 'elasticArmSlap'
  | 'helicopterSlap'
  | 'hit'
  | 'headWobble'
  | 'weakReaction'
  | 'goodReaction'
  | 'spinReaction'
  | 'flailReaction'
  | 'runInPlaceReaction'
  | 'stumbleBack'
  | 'fallDown'
  | 'knockoutFall'
  | 'lyingDown'
  | 'getUp'
  | 'victory';

export interface FighterRigRefs {
  root: Group | null;
  pelvis: Group | null;
  torso: Group | null;
  neck: Group | null;
  head: Group | null;
  leftShoulder: Group | null;
  leftElbow: Group | null;
  leftHand: Group | null;
  rightShoulder: Group | null;
  rightElbow: Group | null;
  rightHand: Group | null;
  leftHip: Group | null;
  leftKnee: Group | null;
  leftFoot: Group | null;
  rightHip: Group | null;
  rightKnee: Group | null;
  rightFoot: Group | null;
}

function resetRigTransforms(refs: FighterRigRefs, basePelvisY: number) {
  const groups = [
    refs.pelvis,
    refs.torso,
    refs.neck,
    refs.head,
    refs.leftShoulder,
    refs.leftElbow,
    refs.leftHand,
    refs.rightShoulder,
    refs.rightElbow,
    refs.rightHand,
    refs.leftHip,
    refs.leftKnee,
    refs.rightHip,
    refs.rightKnee,
  ];
  for (const g of groups) {
    if (g) {
      g.rotation.set(0, 0, 0);
      g.scale.set(1, 1, 1);
    }
  }
  if (refs.pelvis) {
    refs.pelvis.position.set(0, basePelvisY, 0);
  }
}

/**
 * Procedural animation controller supporting idle breathing, personality movement,
 * 4 comedy slap styles (Ninja, Space Launch, Elastic Arm, Helicopter),
 * and exaggerated opponent hit/knockout reactions.
 */
export function applyFighterAnimation(
  refs: FighterRigRefs,
  state: FighterAnimState,
  time: number,
  personality: FighterPersonality,
  basePelvisY: number,
  progress = 0,
) {
  const {
    pelvis,
    torso,
    head,
    leftShoulder,
    leftElbow,
    rightShoulder,
    rightElbow,
    leftHip,
    rightHip,
    leftKnee,
    rightKnee,
  } = refs;
  if (!pelvis || !torso || !head) return;

  resetRigTransforms(refs, basePelvisY);

  const isBeast = personality === 'beast';
  const breathSpeed = isBeast ? 2.1 : 3.2;
  const breath = Math.sin(time * breathSpeed);
  const sway = Math.sin(time * 1.4);

  switch (state) {
    case 'idle':
    case 'lookAtOpponent': {
      pelvis.position.y = basePelvisY + breath * 0.025;
      torso.rotation.x = breath * 0.035;
      torso.scale.set(1 + breath * 0.02, 1, 1 + breath * 0.025);

      if (isBeast) {
        torso.rotation.y = sway * 0.08;
        head.rotation.y = -sway * 0.05;
        head.rotation.z = Math.sin(time * 1.1) * 0.04;
        if (leftShoulder && leftElbow) {
          leftShoulder.rotation.z = 0.24 + breath * 0.04;
          leftShoulder.rotation.x = -0.15;
          leftElbow.rotation.x = -0.55;
        }
        if (rightShoulder && rightElbow) {
          rightShoulder.rotation.z = -0.24 - breath * 0.04;
          rightShoulder.rotation.x = -0.15;
          rightElbow.rotation.x = -0.55;
        }
      } else {
        const fidget = Math.sin(time * 5.5) * 0.025;
        torso.rotation.x = 0.06 + breath * 0.03;
        torso.rotation.y = sway * 0.06;
        head.rotation.y = Math.sin(time * 2.3) * 0.12;
        head.rotation.z = fidget;
        if (leftShoulder && leftElbow) {
          leftShoulder.rotation.z = 0.18 + Math.abs(fidget);
          leftShoulder.rotation.x = -0.35;
          leftElbow.rotation.x = -0.85 + breath * 0.08;
        }
        if (rightShoulder && rightElbow) {
          rightShoulder.rotation.z = -0.18 - Math.abs(fidget);
          rightShoulder.rotation.x = -0.35;
          rightElbow.rotation.x = -0.85 + breath * 0.08;
        }
      }
      break;
    }

    case 'funnyMove': {
      const bounce = Math.abs(Math.sin(time * 4.5)) * 0.08;
      pelvis.position.y = basePelvisY + bounce;
      torso.rotation.z = Math.sin(time * 4.5) * 0.12;
      head.rotation.z = -Math.sin(time * 4.5) * 0.14;
      if (leftShoulder && rightShoulder) {
        leftShoulder.rotation.z = 0.6 + Math.sin(time * 6) * 0.3;
        rightShoulder.rotation.z = -0.6 - Math.sin(time * 6) * 0.3;
      }
      break;
    }

    case 'armStretch': {
      torso.rotation.x = -0.1;
      if (rightShoulder && rightElbow) {
        rightShoulder.rotation.z = -1.35;
        rightShoulder.rotation.x = -0.25;
        rightElbow.rotation.x = -0.2 + Math.sin(time * 5) * 0.15;
      }
      break;
    }

    case 'slapPrep': {
      torso.rotation.y = -0.55;
      if (rightShoulder && rightElbow) {
        rightShoulder.rotation.z = -1.4;
        rightShoulder.rotation.y = -0.6;
        rightElbow.rotation.x = -0.5;
      }
      break;
    }

    case 'slapSwing': {
      const p = progress || 0.5;
      const swing = Math.sin(p * Math.PI);
      pelvis.position.z = swing * 1.4;
      torso.rotation.y = -0.6 + p * 1.3;
      torso.rotation.x = 0.18 * swing;
      if (rightShoulder && rightElbow) {
        rightShoulder.rotation.x = -1.35 * swing;
        rightShoulder.rotation.y = -0.9 + p * 2.0;
        rightElbow.rotation.x = -0.15;
      }
      break;
    }

    case 'slapRecover': {
      torso.rotation.y = 0.15;
      if (rightShoulder && rightElbow) {
        rightShoulder.rotation.z = -0.3;
        rightElbow.rotation.x = -0.4;
      }
      break;
    }

    case 'ninjaSlap': {
      if (progress < 0.22) {
        // Dramatic ninja crouch
        const t = progress / 0.22;
        pelvis.position.y = basePelvisY - t * 0.28;
        torso.rotation.x = t * 0.45;
        if (leftHip && rightHip && leftKnee && rightKnee) {
          leftHip.rotation.x = -t * 0.8;
          rightHip.rotation.x = -t * 0.8;
          leftKnee.rotation.x = t * 1.2;
          rightKnee.rotation.x = t * 1.2;
        }
      } else if (progress < 0.4) {
        // Fast ninja flip & vanish
        const t = (progress - 0.22) / 0.18;
        pelvis.position.y = basePelvisY + t * 2.4;
        pelvis.rotation.x = t * Math.PI * 2;
        pelvis.scale.setScalar(Math.max(0.01, 1 - t));
      } else if (progress < 0.54) {
        // Vanished in ninja smoke
        pelvis.scale.setScalar(0.001);
      } else if (progress < 0.8) {
        // Reappear above opponent & aerial slap!
        const t = (progress - 0.54) / 0.26;
        pelvis.scale.setScalar(1);
        pelvis.position.set(0, basePelvisY + (1 - t) * 2.6, 2.35);
        torso.rotation.y = -0.5 + t * 1.3;
        if (rightShoulder && rightElbow) {
          rightShoulder.rotation.x = -1.45;
          rightShoulder.rotation.y = -0.8 + t * 1.8;
        }
      } else {
        // Dramatic ninja landing pose
        const t = (progress - 0.8) / 0.2;
        pelvis.position.set(0, basePelvisY - (1 - t) * 0.22, (1 - t) * 2.35);
        torso.rotation.x = (1 - t) * 0.35;
      }
      break;
    }

    case 'spaceLaunchSlap': {
      if (progress < 0.18) {
        // Knee bend charge
        const t = progress / 0.18;
        pelvis.position.y = basePelvisY - t * 0.32;
        torso.rotation.x = t * 0.35;
        if (leftHip && rightHip && leftKnee && rightKnee) {
          leftHip.rotation.x = -t * 0.9;
          rightHip.rotation.x = -t * 0.9;
          leftKnee.rotation.x = t * 1.4;
          rightKnee.rotation.x = t * 1.4;
        }
      } else if (progress < 0.56) {
        // Rocket launch upward with spinning rotations
        const t = (progress - 0.18) / 0.38;
        const arc = Math.sin(t * Math.PI * 0.5);
        pelvis.position.set(0, basePelvisY + arc * 6.5, t * 1.1);
        pelvis.rotation.y = t * Math.PI * 6;
        pelvis.rotation.x = t * Math.PI * 2;
      } else if (progress < 0.78) {
        // Rapid meteor descent & dramatic slap
        const t = (progress - 0.56) / 0.22;
        pelvis.position.set(0, basePelvisY + (1 - t) * 6.5, 1.1 + t * 1.15);
        torso.rotation.x = 0.3;
        if (rightShoulder && rightElbow) {
          rightShoulder.rotation.x = -1.5;
          rightShoulder.rotation.y = -0.6 + t * 1.5;
        }
      } else {
        // Recovery back to stance
        const t = (progress - 0.78) / 0.22;
        pelvis.position.set(0, basePelvisY, (1 - t) * 2.25);
      }
      break;
    }

    case 'elasticArmSlap': {
      if (progress < 0.28) {
        // Stretch arm backwards
        const t = progress / 0.28;
        torso.rotation.y = -t * 0.65;
        if (rightShoulder && rightElbow) {
          rightShoulder.rotation.x = 0.8 * t;
          rightShoulder.rotation.z = -1.3 * t;
        }
      } else if (progress < 0.62) {
        // Arm extends in exaggerated cartoon manner across the ring!
        const t = (progress - 0.28) / 0.34;
        const extend = Math.sin(t * Math.PI * 0.5);
        torso.rotation.y = -0.65 + extend * 1.25;
        if (rightShoulder && rightElbow) {
          rightShoulder.rotation.x = -1.55;
          rightShoulder.rotation.y = 0.3;
          rightElbow.scale.set(1, 1 + extend * 4.8, 1);
        }
      } else {
        // Elastic snap back with damped boing
        const t = (progress - 0.62) / 0.38;
        const snap = Math.max(0, 1 - t * 2.2) + Math.sin(t * 22) * (1 - t) * 0.35;
        if (rightShoulder && rightElbow) {
          rightShoulder.rotation.x = -1.2 * (1 - t);
          rightElbow.scale.set(1, Math.max(0.75, 1 + snap * 2.5), 1);
        }
      }
      break;
    }

    case 'helicopterSlap': {
      const spin = progress * Math.PI * 10;
      const lunge = progress < 0.72 ? Math.sin((progress / 0.72) * Math.PI) * 2.1 : 0;
      pelvis.position.set(0, basePelvisY + Math.sin(progress * Math.PI) * 0.35, lunge);
      pelvis.rotation.y = spin;
      if (leftShoulder && rightShoulder) {
        leftShoulder.rotation.z = 1.45;
        rightShoulder.rotation.z = -1.45;
      }
      break;
    }

    case 'hit':
    case 'headWobble': {
      const wobble = Math.sin(time * 24) * 0.35;
      const whip = progress > 0 ? Math.sin(progress * Math.PI) : 1;
      torso.rotation.x = -0.35 * whip;
      head.rotation.z = wobble;
      head.rotation.y = Math.cos(time * 20) * 0.45;
      if (leftShoulder && rightShoulder) {
        leftShoulder.rotation.z = 0.9 * whip;
        rightShoulder.rotation.z = -0.9 * whip;
      }
      break;
    }

    case 'weakReaction': {
      const bell = Math.sin(progress * Math.PI);
      head.rotation.y = -0.45 * bell;
      head.rotation.z = Math.sin(time * 18) * 0.12 * bell;
      torso.rotation.x = -0.14 * bell;
      break;
    }

    case 'goodReaction': {
      const bell = Math.sin(progress * Math.PI);
      pelvis.position.z = -0.45 * bell;
      torso.rotation.x = -0.38 * bell;
      head.rotation.y = -0.75 * bell;
      head.rotation.z = Math.sin(time * 26) * 0.25 * bell;
      if (leftShoulder && rightShoulder) {
        leftShoulder.rotation.z = 0.85 * bell;
        rightShoulder.rotation.z = -0.85 * bell;
      }
      break;
    }

    case 'spinReaction': {
      const bell = Math.sin(progress * Math.PI);
      pelvis.position.set(0, basePelvisY + bell * 0.28, -0.65 * bell);
      pelvis.rotation.y = progress * Math.PI * 4;
      torso.rotation.x = -0.25 * bell;
      if (leftShoulder && rightShoulder) {
        leftShoulder.rotation.z = 1.4 * bell;
        rightShoulder.rotation.z = -1.4 * bell;
      }
      break;
    }

    case 'flailReaction': {
      // Feet leave the ground, fly back with arms/legs flailing, then recover
      const arc = Math.sin(progress * Math.PI);
      const flail = Math.sin(time * 28);
      pelvis.position.set(0, basePelvisY + arc * 1.15, -arc * 1.45);
      torso.rotation.x = -0.45 * arc;
      head.rotation.z = flail * 0.35 * arc;
      if (leftShoulder && rightShoulder) {
        leftShoulder.rotation.z = 1.2 + flail * 0.6;
        rightShoulder.rotation.z = -1.2 - flail * 0.6;
      }
      if (leftHip && rightHip) {
        leftHip.rotation.x = flail * 0.55 * arc;
        rightHip.rotation.x = -flail * 0.55 * arc;
      }
      break;
    }

    case 'runInPlaceReaction': {
      // Loses balance leaning back and runs in place before recovering
      const bell = Math.sin(progress * Math.PI);
      const stride = Math.sin(time * 24) * 0.75 * bell;
      pelvis.position.set(0, basePelvisY + Math.abs(Math.sin(time * 24)) * 0.1 * bell, -0.55 * bell);
      torso.rotation.x = -0.32 * bell;
      if (leftHip && rightHip && leftKnee && rightKnee) {
        leftHip.rotation.x = stride;
        rightHip.rotation.x = -stride;
        leftKnee.rotation.x = Math.max(0, -stride) * 0.9;
        rightKnee.rotation.x = Math.max(0, stride) * 0.9;
      }
      if (leftShoulder && rightShoulder) {
        leftShoulder.rotation.x = -stride * 0.8;
        rightShoulder.rotation.x = stride * 0.8;
      }
      break;
    }

    case 'stumbleBack': {
      const t = progress || 0.5;
      pelvis.position.z = -Math.sin(t * Math.PI) * 1.1;
      torso.rotation.x = -0.38;
      if (leftHip && rightHip) {
        leftHip.rotation.x = -0.3;
        rightHip.rotation.x = 0.3;
      }
      break;
    }

    case 'fallDown':
    case 'knockoutFall': {
      if (progress < 0.62) {
        const t = progress / 0.62;
        pelvis.position.set(0, basePelvisY + Math.sin(t * Math.PI) * 1.65 - t * 0.45, -t * 1.35);
        pelvis.rotation.x = -t * (Math.PI / 2);
        pelvis.rotation.z = Math.sin(t * Math.PI) * 0.75;
        if (leftShoulder && rightShoulder) {
          leftShoulder.rotation.z = 1.6 * Math.sin(t * Math.PI);
          rightShoulder.rotation.z = -1.6 * Math.sin(t * Math.PI);
        }
      } else {
        const t = (progress - 0.62) / 0.38;
        const bounce = Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) * 0.42;
        pelvis.position.set(0, 0.28 + bounce, -1.35);
        pelvis.rotation.x = -Math.PI / 2;
      }
      break;
    }

    case 'lyingDown': {
      pelvis.position.set(0, 0.28, -1.3);
      pelvis.rotation.x = -Math.PI / 2;
      break;
    }

    case 'getUp': {
      pelvis.position.y = basePelvisY * 0.65;
      torso.rotation.x = 0.45;
      if (leftKnee && rightKnee && leftHip && rightHip) {
        leftHip.rotation.x = -0.6;
        rightHip.rotation.x = -0.6;
        leftKnee.rotation.x = 0.8;
        rightKnee.rotation.x = 0.8;
      }
      break;
    }

    case 'victory': {
      const jump = Math.abs(Math.sin(time * 5.2)) * 0.24;
      pelvis.position.y = basePelvisY + jump;
      if (leftShoulder && rightShoulder) {
        leftShoulder.rotation.z = 2.4 + Math.sin(time * 8) * 0.22;
        rightShoulder.rotation.z = -2.4 - Math.sin(time * 8) * 0.22;
      }
      break;
    }
  }
}
