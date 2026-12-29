import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Object3D } from 'three';
import type { InstancedMesh } from 'three';

const CONFETTI_COUNT = 120;
const COLORS = ['#ec4899', '#38bdf8', '#facc15', '#a855f7', '#4ade80', '#ffffff'];

/**
 * Instanced celebratory confetti shower for Knockout and Victory moments.
 */
export function Confetti({ active }: { active: boolean }) {
  const meshRef = useRef<InstancedMesh>(null);
  const scratchRef = useRef(new Object3D());

  const particles = useMemo(
    () =>
      Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
        x: ((Math.sin(i * 19.3) + 1) * 0.5 - 0.5) * 11,
        y: 6 + ((i * 37) % 10),
        z: ((Math.cos(i * 23.7) + 1) * 0.5 - 0.5) * 7,
        speed: 2.2 + (i % 5) * 0.45,
        spin: 2 + (i % 4),
        phase: i * 0.7,
        color: new Color(COLORS[i % COLORS.length]),
      })),
    [],
  );

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    particles.forEach((p, i) => mesh.setColorAt(i, p.color));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [particles]);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh || !active) return;

    const t = clock.getElapsedTime();
    const dummy = scratchRef.current;

    for (let i = 0; i < CONFETTI_COUNT; i++) {
      const p = particles[i];
      const y = 11 - ((t * p.speed + p.phase) % 10.2);
      const x = p.x + Math.sin(t * 2.5 + p.phase) * 0.45;
      dummy.position.set(x, y, p.z);
      dummy.rotation.set(t * p.spin, t * p.spin * 0.7, p.phase);
      dummy.scale.set(0.14, 0.08, 0.02);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, CONFETTI_COUNT]}
      frustumCulled={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial />
    </instancedMesh>
  );
}
