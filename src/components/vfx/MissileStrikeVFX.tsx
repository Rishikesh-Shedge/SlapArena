import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface MissileStrikeVFXProps {
  active: boolean;
  attackerPos: [number, number, number];
  targetPos: [number, number, number];
  progress: number; // 0..1
}

const SMOKE_PUFFS: [number, number, number, number][] = [
  [0, 0.5, 0, 0.65],
  [0.55, 0.9, 0.35, 0.52],
  [-0.55, 0.85, -0.35, 0.55],
  [0.3, 1.45, -0.4, 0.6],
  [-0.35, 1.65, 0.4, 0.58],
  [0, 2.25, 0, 0.72],
];

function CruiseMissile({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Nose cone */}
      <mesh position={[0, -0.85, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.2, 0.55, 10]} />
        <meshStandardMaterial color="#ef4444" roughness={0.35} metalness={0.5} />
      </mesh>
      {/* Fuselage */}
      <mesh>
        <cylinderGeometry args={[0.2, 0.2, 1.25, 12]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.3} metalness={0.75} />
      </mesh>
      {/* Tail fins */}
      {[0, Math.PI / 2].map((rot, idx) => (
        <mesh key={idx} position={[0, 0.45, 0]} rotation={[0, rot, 0]}>
          <boxGeometry args={[0.68, 0.35, 0.04]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.6} />
        </mesh>
      ))}
      {/* Blazing exhaust flame */}
      <mesh position={[0, 1.25, 0]}>
        <coneGeometry args={[0.28, 1.5, 10]} />
        <meshBasicMaterial color="#fb923c" />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <coneGeometry args={[0.16, 1.0, 8]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
    </group>
  );
}

/**
 * Call-of-Duty style Orbital Missile Strike VFX:
 * - 0.00..0.32: Attacker holds a glowing tactical tablet; red laser designator + pulsing target crosshair locks onto opponent.
 * - 0.28..0.56: 3 cruise missiles streak down from space onto the locked target.
 * - 0.56..0.92: Triple BOOM fireballs, expanding shockwave rings, and rising mushroom smoke column.
 */
export function MissileStrikeVFX({
  active,
  attackerPos,
  targetPos,
  progress,
}: MissileStrikeVFXProps) {
  const crosshairRef = useRef<THREE.Group>(null);
  const dir = targetPos[0] >= attackerPos[0] ? 1 : -1;

  const secondaryOffsets = useMemo<[number, number, number][]>(
    () => [
      [-0.75, 0, -0.55],
      [0.75, 0, 0.55],
    ],
    [],
  );

  useFrame(({ clock }) => {
    if (crosshairRef.current && active) {
      crosshairRef.current.rotation.y = clock.getElapsedTime() * 3.5;
    }
  });

  if (!active) return null;

  const showDevice = progress < 0.34;
  const showLock = progress >= 0.05 && progress <= 0.57;
  const lockPulse = 1 + Math.sin(progress * 55) * 0.12;

  // Lead missile (0.28..0.56) + 2 flanking missiles (0.34..0.64)
  const leadT = THREE.MathUtils.clamp((progress - 0.28) / 0.28, 0, 1);
  const leadY = THREE.MathUtils.lerp(42, targetPos[1] + 0.5, Math.pow(leadT, 1.6));

  const flankT = THREE.MathUtils.clamp((progress - 0.35) / 0.29, 0, 1);
  const flankY = THREE.MathUtils.lerp(44, targetPos[1] + 0.5, Math.pow(flankT, 1.6));

  // Explosions: BOOM 1 at 0.56, BOOM 2 at 0.64
  const boom1Age =
    progress >= 0.56 && progress <= 0.88 ? (progress - 0.56) / 0.32 : -1;
  const boom2Age =
    progress >= 0.64 && progress <= 0.96 ? (progress - 0.64) / 0.32 : -1;

  return (
    <group>
      {/* Tactical CoD Target-Designator Tablet in front of attacker */}
      {showDevice && (
        <group
          position={[attackerPos[0] + dir * 0.45, attackerPos[1] + 1.25, attackerPos[2] + 0.15]}
          rotation={[-0.35, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
        >
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.26, 0.04]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.024]}>
            <planeGeometry args={[0.32, 0.2]} />
            <meshBasicMaterial color="#0ea5e9" />
          </mesh>
          <mesh position={[0, 0, 0.026]}>
            <ringGeometry args={[0.04, 0.065, 16]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        </group>
      )}

      {/* Red orbital laser lock + pulsing target crosshair on opponent */}
      {showLock && (
        <group position={[targetPos[0], targetPos[1] + 0.04, targetPos[2]]}>
          {/* Vertical orbital targeting beam */}
          <mesh position={[0, 20, 0]}>
            <cylinderGeometry args={[0.045, 0.09, 40, 12]} />
            <meshBasicMaterial color="#ef4444" transparent opacity={0.55} />
          </mesh>
          {/* Pulsing crosshair rings */}
          <group ref={crosshairRef} scale={lockPulse}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.7, 0.88, 32]} />
              <meshBasicMaterial color="#ef4444" side={THREE.DoubleSide} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.25, 0.34, 24]} />
              <meshBasicMaterial color="#facc15" side={THREE.DoubleSide} />
            </mesh>
            {[0, Math.PI / 2].map((r, i) => (
              <mesh key={i} rotation={[-Math.PI / 2, 0, r]}>
                <planeGeometry args={[2.1, 0.08]} />
                <meshBasicMaterial color="#ef4444" side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        </group>
      )}

      {/* Lead Cruise Missile incoming from space */}
      {progress >= 0.28 && progress < 0.56 && (
        <CruiseMissile position={[targetPos[0], leadY, targetPos[2]]} scale={1.15} />
      )}

      {/* 2 Flanking Warheads */}
      {progress >= 0.35 &&
        progress < 0.64 &&
        secondaryOffsets.map(([ox, , oz], idx) => (
          <CruiseMissile
            key={idx}
            position={[targetPos[0] + ox, flankY, targetPos[2] + oz]}
            scale={0.85}
          />
        ))}

      {/* BOOM 1: Main Fireball + Shockwave + Mushroom Smoke */}
      {boom1Age >= 0 && (
        <group position={[targetPos[0], targetPos[1] + 0.3, targetPos[2]]}>
          <mesh scale={0.6 + Math.sin(Math.min(1, boom1Age * 1.4) * Math.PI) * 2.5}>
            <sphereGeometry args={[0.7, 16, 12]} />
            <meshBasicMaterial
              color={boom1Age < 0.25 ? '#fef08a' : '#f97316'}
              transparent
              opacity={Math.max(0, 1 - boom1Age * 1.15)}
            />
          </mesh>
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            scale={0.5 + boom1Age * 4.5}
          >
            <ringGeometry args={[0.75, 1.05, 32]} />
            <meshBasicMaterial
              color="#fb923c"
              transparent
              opacity={Math.max(0, 1 - boom1Age * 1.2)}
              side={THREE.DoubleSide}
            />
          </mesh>
          {SMOKE_PUFFS.map(([sx, sy, sz, sr], idx) => (
            <mesh
              key={idx}
              position={[
                sx * (1 + boom1Age * 1.4),
                sy + boom1Age * 2.8,
                sz * (1 + boom1Age * 1.4),
              ]}
              scale={0.6 + boom1Age * 1.2}
            >
              <sphereGeometry args={[sr, 10, 8]} />
              <meshStandardMaterial
                color="#334155"
                roughness={0.95}
                transparent
                opacity={Math.max(0, (1 - boom1Age) * 0.85)}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* BOOM 2: Secondary twin explosions */}
      {boom2Age >= 0 &&
        secondaryOffsets.map(([ox, , oz], idx) => (
          <group
            key={idx}
            position={[targetPos[0] + ox, targetPos[1] + 0.3, targetPos[2] + oz]}
          >
            <mesh scale={0.5 + Math.sin(Math.min(1, boom2Age * 1.4) * Math.PI) * 1.9}>
              <sphereGeometry args={[0.55, 14, 10]} />
              <meshBasicMaterial
                color={boom2Age < 0.25 ? '#ffffff' : '#ef4444'}
                transparent
                opacity={Math.max(0, 1 - boom2Age * 1.2)}
              />
            </mesh>
          </group>
        ))}
    </group>
  );
}
