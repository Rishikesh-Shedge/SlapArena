import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry } from 'three';
import type { Group } from 'three';
import { CartoonDragon } from './CartoonDragon';

interface SpaceBackdropProps {
  showSolarSystem?: boolean;
  showTornado?: boolean;
  tornadoPos?: [number, number, number];
  showSlingshot?: boolean;
  slingshotOrigin?: [number, number, number];
  showDragon?: boolean;
  dragonPos?: [number, number, number];
  dragonTargetPos?: [number, number, number];
  dragonSneezeProgress?: number | null;
}

/**
 * Solar System (Sun, orbiting Earth, Saturn with rings, stars) above the stadium roof,
 * plus move-specific props (Tornado Drill, Human Slingshot ropes, Cartoon Dragon).
 */
export function SpaceBackdrop({
  showSolarSystem = false,
  showTornado = false,
  tornadoPos = [-1.45, 1.0, 0],
  showSlingshot = false,
  slingshotOrigin = [-2.2, 1.8, 0],
  showDragon = false,
  dragonPos = [-2.35, 3.35, -0.55],
  dragonTargetPos = [-1.45, 2.0, 0],
  dragonSneezeProgress = null,
}: SpaceBackdropProps) {
  const earthOrbitRef = useRef<Group>(null);
  const saturnOrbitRef = useRef<Group>(null);
  const tornadoRef = useRef<Group>(null);

  const starGeo = useMemo(() => {
    const count = 220;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = a - Math.floor(a);
      const b = Math.sin((i + 100) * 78.233) * 43758.5453;
      const r2 = b - Math.floor(b);
      const c = Math.sin((i + 200) * 39.425) * 43758.5453;
      const r3 = c - Math.floor(c);
      positions[i * 3] = (r1 - 0.5) * 68;
      positions[i * 3 + 1] = 28 + r2 * 42;
      positions[i * 3 + 2] = (r3 - 0.5) * 44 - 8;
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (earthOrbitRef.current) earthOrbitRef.current.rotation.y = t * 0.7;
    if (saturnOrbitRef.current) saturnOrbitRef.current.rotation.y = -t * 0.45;
    if (tornadoRef.current && showTornado) {
      tornadoRef.current.rotation.y = t * 20;
    }
  });

  return (
    <group>
      {/* Starfield */}
      <points geometry={starGeo} frustumCulled={false}>
        <pointsMaterial color="#ffffff" size={0.18} sizeAttenuation />
      </points>

      {/* Solar System (Sun + Orbiting Earth & Saturn with rings) */}
      {showSolarSystem && (
        <group position={[0, 44, -6]}>
          {/* Sun */}
          <mesh>
            <sphereGeometry args={[3.2, 24, 18]} />
            <meshBasicMaterial color="#facc15" />
          </mesh>

          {/* Orbit rings */}
          {[7.5, 13.5].map((r, idx) => (
            <mesh key={idx} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[r, 0.06, 6, 48]} />
              <meshBasicMaterial color="#64748b" transparent opacity={0.45} />
            </mesh>
          ))}

          {/* Orbiting Earth */}
          <group ref={earthOrbitRef}>
            <mesh position={[7.5, 0, 0]}>
              <sphereGeometry args={[1.3, 18, 14]} />
              <meshStandardMaterial color="#0ea5e9" roughness={0.4} />
            </mesh>
          </group>

          {/* Orbiting Saturn with Rings */}
          <group ref={saturnOrbitRef}>
            <group position={[-13.5, 0, 0]}>
              <mesh>
                <sphereGeometry args={[1.8, 18, 14]} />
                <meshStandardMaterial color="#fde047" roughness={0.5} />
              </mesh>
              <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
                <torusGeometry args={[3.0, 0.22, 8, 36]} />
                <meshStandardMaterial color="#f59e0b" />
              </mesh>
            </group>
          </group>
        </group>
      )}

      {/* Tornado Drill Cone */}
      {showTornado && (
        <group ref={tornadoRef} position={tornadoPos}>
          <mesh position={[0, 1.3, 0]}>
            <coneGeometry args={[1.35, 2.6, 16, 1, true]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.42} wireframe />
          </mesh>
        </group>
      )}

      {/* Human Slingshot Elastic Ropes */}
      {showSlingshot && (
        <group position={slingshotOrigin}>
          {[-0.9, 0.9].map((zOff, idx) => (
            <mesh key={idx} position={[0, 0, zOff]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.045, 0.045, 2.8, 8]} />
              <meshBasicMaterial color="#ec4899" />
            </mesh>
          ))}
        </group>
      )}

      {/* Funny Low-Poly Cartoon Dragon for Dragon Sneeze */}
      {showDragon && (
        <CartoonDragon
          position={dragonPos}
          targetPos={dragonTargetPos}
          sneezeProgress={dragonSneezeProgress}
        />
      )}
    </group>
  );
}
