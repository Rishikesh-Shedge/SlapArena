import type * as THREE from 'three';
import type { MoveType } from '../animations/SignatureMoves';
import type { MixamoAnimState } from './MixamoFighter';

/**
 * Applies the choreographed arena movement, rotation, and squash/stretch
 * for all 8 signature moves, hit reactions, KO falls, and victory hops.
 * Local +Z always faces the opponent.
 */
export function applyMoveChoreography(
  group: THREE.Group,
  animState: MixamoAnimState,
  animProgress: number,
  moveType: MoveType,
  powerScale: number,
  elapsedTime: number,
  baseScale = 1,
): void {
  group.position.set(0, 0, 0);
  group.rotation.set(0, 0, 0);
  group.scale.setScalar(baseScale);

  const p = animProgress;
  const t = elapsedTime;

  if (animState === 'idle') {
    return;
  }

  if (animState === 'attackMove') {
    if (moveType === 'spaceMeteor') {
      const peakY = 8.0 + 36.0 * powerScale;
      if (p < 0.1) {
        const k = p / 0.1;
        group.position.y = -k * 0.25;
        group.position.x = Math.sin(t * 60) * 0.07;
        group.scale.set(
          baseScale * (1 + k * 0.25),
          baseScale * (1 - k * 0.28),
          baseScale * (1 + k * 0.25),
        );
      } else if (p < 0.28) {
        const k = 1 - Math.pow(1 - (p - 0.1) / 0.18, 3);
        group.position.y = k * peakY;
        group.scale.set(baseScale * 0.85, baseScale * 1.25, baseScale * 0.85);
      } else if (p < 0.5) {
        const k = (p - 0.28) / 0.22;
        group.position.y = peakY + Math.sin(k * Math.PI) * 0.8;
        group.rotation.y = k * Math.PI * 2;
      } else if (p < 0.72) {
        const k = Math.pow((p - 0.5) / 0.22, 2.2);
        group.position.set(0, (1 - k) * peakY, k * 2.02);
        group.rotation.x = 0.45;
      } else if (p < 0.85) {
        const k = 1 - Math.pow(1 - (p - 0.72) / 0.13, 4);
        group.position.set(0, 0, 2.02);
        group.rotation.y = -0.6 + k * 1.2;
      } else {
        const k = (p - 0.85) / 0.15;
        group.position.set(0, Math.sin(k * Math.PI) * 0.35, (1 - k) * 2.02);
      }
      return;
    }

    if (moveType === 'timeSnap') {
      if (p < 0.16) {
        group.rotation.z = Math.sin((p / 0.16) * Math.PI) * 0.12;
      } else if (p < 0.48) {
        const k = (p - 0.16) / 0.32;
        group.position.z = k * 2.02;
        group.position.y = Math.abs(Math.sin(k * Math.PI * 4)) * 0.08;
      } else if (p < 0.6) {
        const k = (p - 0.48) / 0.12;
        group.position.z = 2.02;
        group.rotation.y = -0.5 + k * 1.1;
      } else if (p < 0.84) {
        const k = (p - 0.6) / 0.24;
        group.position.z = (1 - k) * 2.02;
      }
      return;
    }

    if (moveType === 'magicPortal') {
      if (p < 0.22) {
        group.rotation.y = Math.sin((p / 0.22) * Math.PI * 2) * 0.25;
      } else if (p < 0.44) {
        const k = (p - 0.22) / 0.22;
        group.position.z = k * 0.95;
        group.scale.setScalar(baseScale * Math.max(0.12, 1 - k * 0.88));
      } else if (p < 0.62) {
        const k = (p - 0.44) / 0.18;
        group.position.z = 3.75;
        group.rotation.y = Math.PI;
        group.scale.setScalar(baseScale * (0.12 + k * 0.88));
      } else if (p < 0.78) {
        const k = 1 - Math.pow(1 - (p - 0.62) / 0.16, 3);
        group.position.z = 3.75 - k * 0.25;
        group.rotation.y = Math.PI - 0.5 + k * 1.1;
      } else {
        const k = (p - 0.78) / 0.22;
        group.position.set(0, Math.sin(k * Math.PI) * 1.2, (1 - k) * 3.5);
        group.rotation.y = (1 - k) * Math.PI;
      }
      return;
    }

    if (moveType === 'tornadoDrill') {
      if (p < 0.35) {
        const k = p / 0.35;
        group.rotation.y = k * Math.PI * 10;
        group.position.y = -k * 0.9;
      } else if (p < 0.62) {
        const k = (p - 0.35) / 0.27;
        group.position.set(0, -0.9 + k * 0.9, 3.65);
        group.rotation.y = Math.PI + k * Math.PI * 6;
      } else {
        const k = (p - 0.62) / 0.38;
        group.position.set(0, Math.sin(k * Math.PI) * 0.5, (1 - k) * 3.65);
        group.rotation.y = (1 - k) * Math.PI;
      }
      return;
    }

    if (moveType === 'humanSlingshot') {
      if (p < 0.45) {
        const k = p / 0.45;
        group.position.z = -k * 1.4;
        group.rotation.x = -0.35 * k;
      } else if (p < 0.72) {
        const k = 1 - Math.pow(1 - (p - 0.45) / 0.27, 4);
        group.position.set(0, Math.sin(k * Math.PI) * 0.9, -1.4 + k * 3.42);
        group.rotation.x = 0.25 * Math.sin(k * Math.PI);
      } else {
        const k = (p - 0.72) / 0.28;
        group.position.z = (1 - k) * 2.02;
      }
      return;
    }

    if (moveType === 'smoothDancer') {
      if (p < 0.55) {
        group.rotation.y = p * Math.PI * 8;
        group.position.z = Math.sin(p * Math.PI * 2) * 0.4;
        group.position.y = p > 0.35 ? 0.22 : 0;
      } else if (p < 0.8) {
        const k = (p - 0.55) / 0.25;
        group.position.z = k * 2.02;
      } else {
        const k = (p - 0.8) / 0.2;
        group.position.z = (1 - k) * 2.02;
      }
      return;
    }

    if (moveType === 'shadowClones') {
      // Attacker holds the Naruto hand-sign seal (0..0.24), lets the 4 clones swarm,
      // and stays poised for the final poof knockdown.
      if (p < 0.24) {
        group.position.y = -0.08 * Math.sin((p / 0.24) * Math.PI);
        group.rotation.x = 0.08 * Math.sin((p / 0.24) * Math.PI);
      }
      return;
    }

    // dragonSneeze
    const k = Math.sin(p * Math.PI);
    group.position.z = k * 2.02;
    return;
  }

  if (animState === 'hitLight') {
    const bell = Math.sin(p * Math.PI);
    group.position.z = -0.22 * bell;
    group.rotation.x = -0.18 * bell;
    group.rotation.z = Math.sin(t * 22) * 0.14 * bell;
    return;
  }

  if (animState === 'hitMedium') {
    const bell = Math.sin(p * Math.PI);
    group.position.z = -0.55 * bell;
    group.rotation.y = p * Math.PI * 2;
    group.rotation.x = -0.3 * bell;
    return;
  }

  if (animState === 'hitHeavy') {
    if (p < 0.45) {
      const k = p / 0.45;
      group.position.set(0, Math.sin(k * Math.PI) * 1.5, -k * 1.2);
      group.rotation.y = k * Math.PI * 4;
      group.rotation.x = -k * (Math.PI / 2);
    } else if (p < 0.78) {
      const k = (p - 0.45) / 0.33;
      const bounce = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * 0.55;
      group.position.set(0, 0.18 + bounce, -1.2);
      group.rotation.x = -Math.PI / 2;
    } else {
      const k = (p - 0.78) / 0.22;
      group.position.set(0, 0.18 * (1 - k), -(1 - k) * 1.2);
      group.rotation.x = -(1 - k) * (Math.PI / 2);
      group.rotation.z = Math.sin(t * 16) * 0.18 * (1 - k);
    }
    return;
  }

  if (animState === 'hitToing') {
    if (p < 0.55) {
      const k = p / 0.55;
      const spring = Math.sin(k * Math.PI * 3);
      group.position.y = Math.abs(spring) * 0.85 * (1 - k * 0.4);
      group.scale.set(
        baseScale * (1 - spring * 0.28),
        baseScale * (1 + spring * 0.35),
        baseScale * (1 - spring * 0.28),
      );
      group.rotation.z = spring * 0.25;
    } else {
      const k = (p - 0.55) / 0.45;
      group.position.set(0, 0.18 + Math.abs(Math.sin(k * Math.PI)) * 0.3 * (1 - k), 0.6 * k);
      group.rotation.x = Math.PI / 2;
    }
    return;
  }

  if (animState === 'hitPancake') {
    const flat = Math.sin(p * Math.PI);
    group.scale.set(
      baseScale * (1 + flat * 0.55),
      baseScale * Math.max(0.16, 1 - flat * 0.84),
      baseScale * (1 + flat * 0.55),
    );
    return;
  }

  if (animState === 'koFall') {
    if (p < 0.6) {
      const k = p / 0.6;
      group.position.set(0, Math.sin(k * Math.PI) * 1.6, -k * 1.1);
      group.rotation.x = -k * (Math.PI / 2);
    } else {
      const k = (p - 0.6) / 0.4;
      const bounce = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * 0.45;
      group.position.set(0, 0.18 + bounce, -1.1);
      group.rotation.x = -Math.PI / 2;
    }
    return;
  }

  if (animState === 'koDown') {
    group.position.set(0, 0.18, -1.1);
    group.rotation.x = -Math.PI / 2;
    return;
  }

  if (animState === 'sneezeFall') {
    // Player reaction to Dragon Sneeze (animProgress is 0..1 across post-impact 3.0s):
    // 0.00..0.33 (1.0s): fly back slightly (max 0.75m, stays on platform), land on back, bounce once
    // 0.33..0.60 (0.8s): lie still on back
    // 0.60..1.00 (1.2s): get back up and return to spot
    if (p < 0.2) {
      const k = p / 0.2;
      group.position.set(0, Math.sin(k * Math.PI) * 0.45, -k * 0.75);
      group.rotation.x = -k * (Math.PI / 2);
    } else if (p < 0.33) {
      const k = (p - 0.2) / 0.13;
      const bounce = Math.sin(k * Math.PI) * 0.26;
      group.position.set(0, 0.16 + bounce, -0.75);
      group.rotation.x = -Math.PI / 2;
    } else if (p < 0.6) {
      group.position.set(0, 0.16, -0.75);
      group.rotation.x = -Math.PI / 2;
    } else {
      const k = (p - 0.6) / 0.4;
      group.position.set(0, 0.16 * (1 - k), -(1 - k) * 0.75);
      group.rotation.x = -(1 - k) * (Math.PI / 2);
    }
    return;
  }

  if (animState === 'victory') {
    group.position.y = Math.abs(Math.sin(t * 5.2)) * 0.24;
  }
}
