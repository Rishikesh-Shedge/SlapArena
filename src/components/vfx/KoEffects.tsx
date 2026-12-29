import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';

interface KoEffectsProps {
  showGhost: boolean;
  ghostPosition?: [number, number, number];
  showFireworks: boolean;
}

const FIREWORK_CENTERS: [number, number, number][] = [
  [-3.2, 5.4, -2.5],
  [0, 6.2, -3.0],
  [3.2, 5.4, -2.5],
];

const SPARK_DIRS: [number, number, number][] = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  const b = (i % 3) * 0.5 - 0.5;
  return [Math.cos(a), Math.sin(a), b];
});

/**
 * Tiny cartoon ghost floating up from the defeated fighter + celebratory fireworks.
 */
export function KoEffects({
  showGhost,
  ghostPosition = [1.45, 1.2, 0],
  showFireworks,
}: KoEffectsProps) {
  const ghostRef = useRef<Group>(null);
  const fwRefs = useRef<(Group | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (ghostRef.current && showGhost) {
      const cycle = (t * 0.55) % 1;
      ghostRef.current.position.set(
        ghostPosition[0] + Math.sin(t * 3.5) * 0.18,
        ghostPosition[1] + cycle * 2.8,
        ghostPosition[2],
      );
      ghostRef.current.rotation.y = Math.sin(t * 2) * 0.2;
    }

    if (showFireworks) {
      fwRefs.current.forEach((grp, idx) => {
        if (!grp) return;
        const phase = (t * 0.9 + idx * 0.33) % 1;
        grp.scale.setScalar(0.2 + phase * 1.6);
      });
    }
  });

  return (
    <group>
      {/* Tiny Cartoon Ghost */}
      {showGhost && (
        <group ref={ghostRef} position={ghostPosition}>
          <mesh>
            <sphereGeometry args={[0.2, 14, 12]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={0.75} />
          </mesh>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.2, 0.24, 0.24, 14]} />
            <meshBasicMaterial color="#e0f2fe" transparent opacity={0.7} />
          </mesh>
          {[-0.07, 0.07].map((ex, i) => (
            <mesh key={i} position={[ex, 0.03, 0.18]}>
              <sphereGeometry args={[0.03, 8, 6]} />
              <meshBasicMaterial color="#0f172a" />
            </mesh>
          ))}
        </group>
      )}

      {/* Celebratory Fireworks */}
      {showFireworks &&
        FIREWORK_CENTERS.map((center, fIdx) => (
          <group
            key={fIdx}
            ref={(el) => {
              fwRefs.current[fIdx] = el;
            }}
            position={center}
          >
            {SPARK_DIRS.map((dir, sIdx) => (
              <mesh key={sIdx} position={dir}>
                <octahedronGeometry args={[0.09, 0]} />
                <meshBasicMaterial
                  color={
                    fIdx === 0 ? '#facc15' : fIdx === 1 ? '#ec4899' : '#38bdf8'
                  }
                />
              </mesh>
            ))}
          </group>
        ))}
    </group>
  );
}
