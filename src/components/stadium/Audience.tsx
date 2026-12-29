import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Object3D } from 'three';
import type { InstancedMesh } from 'three';
import { useCrowdStore } from '../../store/useCrowdStore';
import { generateArenaSeats } from './layout';

const SKIN_TONES = ['#fbd3b6', '#e8b48a', '#c98e62', '#9c623d', '#6e4026'];
const HAIR_COLORS = ['#1c1917', '#451a03', '#92400e', '#eab308', '#9f1239', '#64748b'];
const SHIRT_COLORS = [
  '#2563eb',
  '#ec4899',
  '#10b981',
  '#f59e0b',
  '#8b5cf6',
  '#ef4444',
  '#06b6d4',
  '#f8fafc',
];
const PANTS_COLORS = ['#0f172a', '#1e293b', '#334155', '#312e81'];

/**
 * Realistic instanced adult spectators seated ON the 4-sided stadium chairs:
 * - Natural human proportions (head radius 0.13m, seated hip at chair cushion height)
 * - 12 clothing/appearance variations
 * - Sit idle, clap, cheer, point, gasp, and stand up to celebrate
 * - Freezes cleanly during Time Snap
 */
export function Audience() {
  const torsoRef = useRef<InstancedMesh>(null);
  const headRef = useRef<InstancedMesh>(null);
  const hairRef = useRef<InstancedMesh>(null);
  const thighRef = useRef<InstancedMesh>(null);
  const shinRef = useRef<InstancedMesh>(null);
  const leftArmRef = useRef<InstancedMesh>(null);
  const rightArmRef = useRef<InstancedMesh>(null);

  const dummy = useMemo(() => new Object3D(), []);
  const seats = useMemo(() => generateArenaSeats(), []);
  const lastUpdateRef = useRef(-1);

  useEffect(() => {
    const torso = torsoRef.current;
    const head = headRef.current;
    const hair = hairRef.current;
    const thigh = thighRef.current;
    const shin = shinRef.current;
    const leftArm = leftArmRef.current;
    const rightArm = rightArmRef.current;
    if (!torso || !head || !hair || !thigh || !shin || !leftArm || !rightArm) {
      return;
    }

    const c = new Color();
    seats.forEach((s, i) => {
      torso.setColorAt(i, c.set(SHIRT_COLORS[s.shirtIndex % SHIRT_COLORS.length]));
      leftArm.setColorAt(i, c.set(SHIRT_COLORS[s.shirtIndex % SHIRT_COLORS.length]));
      rightArm.setColorAt(i, c.set(SHIRT_COLORS[s.shirtIndex % SHIRT_COLORS.length]));
      head.setColorAt(i, c.set(SKIN_TONES[s.skinIndex % SKIN_TONES.length]));
      hair.setColorAt(i, c.set(HAIR_COLORS[s.hairIndex % HAIR_COLORS.length]));
      thigh.setColorAt(i, c.set(PANTS_COLORS[s.pantsIndex % PANTS_COLORS.length]));
      shin.setColorAt(i, c.set(PANTS_COLORS[s.pantsIndex % PANTS_COLORS.length]));
    });

    [torso, head, hair, thigh, shin, leftArm, rightArm].forEach((m) => {
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }, [seats]);

  useFrame(({ clock }) => {
    const { mood, frozen } = useCrowdStore.getState();
    if (frozen) return;

    const now = clock.getElapsedTime();
    if (lastUpdateRef.current >= 0 && now - lastUpdateRef.current < 0.033) return;
    lastUpdateRef.current = now;

    const torso = torsoRef.current;
    const head = headRef.current;
    const hair = hairRef.current;
    const thigh = thighRef.current;
    const shin = shinRef.current;
    const leftArm = leftArmRef.current;
    const rightArm = rightArmRef.current;
    if (!torso || !head || !hair || !thigh || !shin || !leftArm || !rightArm) {
      return;
    }

    const isStandCheer = mood === 'hype' || mood === 'celebrate';
    const isGasp = mood === 'gasp';
    const isCheer = mood === 'cheer' || mood === 'laugh';

    for (let i = 0; i < seats.length; i++) {
      const s = seats[i];
      const t = now * s.speed + s.phase;
      const sinF = Math.sin(s.facing);
      const cosF = Math.cos(s.facing);

      // Stand up on hype/celebrate for ~70% of spectators
      const standsUp = isStandCheer && s.personVariant % 10 < 7;
      const jump = standsUp ? Math.abs(Math.sin(t * 4.5)) * 0.14 : 0;
      const hipY = s.y + (standsUp ? 0.62 + jump : 0.43);

      // Torso (natural adult width/height)
      dummy.position.set(s.x, hipY + 0.25, s.z);
      dummy.rotation.set(0, s.facing, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      torso.setMatrixAt(i, dummy.matrix);

      // Head (natural adult proportion 0.13m radius)
      dummy.position.set(s.x, hipY + 0.62, s.z);
      dummy.rotation.set(isGasp ? -0.15 : Math.sin(t) * 0.05, s.facing, 0);
      dummy.updateMatrix();
      head.setMatrixAt(i, dummy.matrix);

      // Hair cap
      dummy.position.set(s.x, hipY + 0.66, s.z);
      dummy.rotation.set(0, s.facing, 0);
      dummy.updateMatrix();
      hair.setMatrixAt(i, dummy.matrix);

      // Seated thighs (horizontal forward toward platform) or standing
      if (standsUp) {
        dummy.position.set(s.x, hipY - 0.16, s.z);
        dummy.rotation.set(0, s.facing, 0);
      } else {
        dummy.position.set(s.x + sinF * 0.16, hipY, s.z + cosF * 0.16);
        dummy.rotation.set(Math.PI / 2, s.facing, 0);
      }
      dummy.updateMatrix();
      thigh.setMatrixAt(i, dummy.matrix);

      // Shins (vertical down to floor/riser)
      dummy.position.set(
        s.x + sinF * (standsUp ? 0.02 : 0.3),
        s.y + 0.2,
        s.z + cosF * (standsUp ? 0.02 : 0.3),
      );
      dummy.rotation.set(0, s.facing, 0);
      dummy.updateMatrix();
      shin.setMatrixAt(i, dummy.matrix);

      // Arms (clap, cheer, point, gasp, or stand celebrate)
      const shoulderOffset = 0.21;
      let lLift = 0.2;
      let rLift = -0.2;
      let fwdTilt = 0;

      if (isGasp) {
        lLift = 1.6;
        rLift = -1.6;
        fwdTilt = -0.5;
      } else if (standsUp || isCheer || s.action === 'cheer') {
        lLift = 2.3 + Math.sin(t * 6) * 0.35;
        rLift = -2.3 - Math.sin(t * 6) * 0.35;
      } else if (s.action === 'clap') {
        fwdTilt = -0.9;
        lLift = 0.4 + Math.abs(Math.sin(t * 7)) * 0.35;
        rLift = -0.4 - Math.abs(Math.sin(t * 7)) * 0.35;
      } else if (s.action === 'point') {
        fwdTilt = -1.1;
        rLift = -0.1;
      }

      dummy.position.set(
        s.x - cosF * shoulderOffset,
        hipY + 0.42,
        s.z + sinF * shoulderOffset,
      );
      dummy.rotation.set(fwdTilt, s.facing, lLift);
      dummy.updateMatrix();
      leftArm.setMatrixAt(i, dummy.matrix);

      dummy.position.set(
        s.x + cosF * shoulderOffset,
        hipY + 0.42,
        s.z - sinF * shoulderOffset,
      );
      dummy.rotation.set(fwdTilt, s.facing, rLift);
      dummy.updateMatrix();
      rightArm.setMatrixAt(i, dummy.matrix);
    }

    [torso, head, hair, thigh, shin, leftArm, rightArm].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
    });
  });

  return (
    <group>
      <instancedMesh ref={torsoRef} args={[undefined, undefined, seats.length]} frustumCulled={false}>
        <boxGeometry args={[0.34, 0.48, 0.2]} />
        <meshLambertMaterial />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[undefined, undefined, seats.length]} frustumCulled={false}>
        <sphereGeometry args={[0.13, 10, 8]} />
        <meshLambertMaterial />
      </instancedMesh>
      <instancedMesh ref={hairRef} args={[undefined, undefined, seats.length]} frustumCulled={false}>
        <sphereGeometry args={[0.138, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshLambertMaterial />
      </instancedMesh>
      <instancedMesh ref={thighRef} args={[undefined, undefined, seats.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.09, 0.08, 0.34, 8]} />
        <meshLambertMaterial />
      </instancedMesh>
      <instancedMesh ref={shinRef} args={[undefined, undefined, seats.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.075, 0.06, 0.36, 8]} />
        <meshLambertMaterial />
      </instancedMesh>
      <instancedMesh ref={leftArmRef} args={[undefined, undefined, seats.length]} frustumCulled={false}>
        <capsuleGeometry args={[0.045, 0.3, 4, 6]} />
        <meshLambertMaterial />
      </instancedMesh>
      <instancedMesh ref={rightArmRef} args={[undefined, undefined, seats.length]} frustumCulled={false}>
        <capsuleGeometry args={[0.045, 0.3, 4, 6]} />
        <meshLambertMaterial />
      </instancedMesh>
    </group>
  );
}
