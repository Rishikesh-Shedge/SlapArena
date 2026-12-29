import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Mesh } from 'three';

interface SlapVFXProps {
  showSmoke: boolean;
  smokeProgress: number;
  showImpact: boolean;
  impactProgress: number;
  impactIntensity?: number;
  impactPosition?: [number, number, number];
  smokePosition?: [number, number, number];
}

const SMOKE_OFFSETS: [number, number, number][] = [
  [0, 0.2, 0],
  [-0.45, 0.4, 0.2],
  [0.45, 0.35, -0.2],
  [0.1, 0.7, 0.25],
  [-0.25, 0.6, -0.25],
];

const STAR_ANGLES = [0, 1, 2, 3, 4, 5].map((i) => (i / 6) * Math.PI * 2);

/**
 * Intensity-scaled comic impact starburst, shockwave ring,
 * radiating comic stars/streaks, and ninja smoke puff particles.
 */
export function SlapVFX({
  showSmoke,
  smokeProgress,
  showImpact,
  impactProgress,
  impactIntensity = 1,
  impactPosition = [1.25, 2.0, 0.2],
  smokePosition = [-1.55, 1.5, 0],
}: SlapVFXProps) {
  const impactRef = useRef<Group>(null);
  const ringRef = useRef<Mesh>(null);
  const smokeRef = useRef<Group>(null);

  useFrame(() => {
    if (impactRef.current && showImpact) {
      const s = (0.35 + Math.sin(impactProgress * Math.PI) * 1.2) * impactIntensity;
      impactRef.current.scale.setScalar(s);
      impactRef.current.rotation.z = impactProgress * 2.5;
    }
    if (ringRef.current && showImpact) {
      const rs = (0.25 + impactProgress * 2.2) * impactIntensity;
      ringRef.current.scale.setScalar(rs);
    }
    if (smokeRef.current && showSmoke) {
      const ss = 0.5 + smokeProgress * 1.4;
      smokeRef.current.scale.setScalar(ss);
    }
  });

  return (
    <group>
      {/* Ninja Smoke Puffs */}
      {showSmoke && (
        <group ref={smokeRef} position={smokePosition}>
          {SMOKE_OFFSETS.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <dodecahedronGeometry args={[0.38, 1]} />
              <meshStandardMaterial
                color="#e2e8f0"
                transparent
                opacity={Math.max(0, 0.85 * (1 - smokeProgress))}
                roughness={0.9}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Comic Impact Starburst, Shockwave Ring & Radiating Stars/Streaks */}
      {showImpact && (
        <group position={impactPosition}>
          <group ref={impactRef}>
            <mesh>
              <octahedronGeometry args={[0.52, 0]} />
              <meshBasicMaterial color="#facc15" />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 4]} scale={[1.3, 0.45, 0.45]}>
              <octahedronGeometry args={[0.58, 0]} />
              <meshBasicMaterial color="#ec4899" />
            </mesh>
          </group>

          <mesh ref={ringRef} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.55, 0.06, 8, 24]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={Math.max(0, 1 - impactProgress)}
            />
          </mesh>

          {STAR_ANGLES.map((angle, idx) => {
            const dist = (0.35 + impactProgress * 1.65) * impactIntensity;
            return (
              <mesh
                key={idx}
                position={[
                  Math.cos(angle) * dist * 0.4,
                  Math.sin(angle) * dist,
                  Math.cos(angle + 1) * dist * 0.4,
                ]}
                rotation={[0, 0, angle]}
                scale={[0.14, 0.14 + impactProgress * 0.18, 0.14]}
              >
                <octahedronGeometry args={[1, 0]} />
                <meshBasicMaterial
                  color={idx % 2 === 0 ? '#facc15' : '#ffffff'}
                  transparent
                  opacity={Math.max(0, 1 - impactProgress)}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
}
