import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending } from 'three';
import type { Group } from 'three';

interface AnimeSlapVFXProps {
  showRasengan: boolean;
  rasenganPos: [number, number, number];
  showFireDive: boolean;
  firePos: [number, number, number];
  showFart: boolean;
  fartProgress: number;
  fartPos: [number, number, number];
  showGenjutsu: boolean;
  genjutsuPos: [number, number, number];
  showEntryPortal?: boolean;
  entryPortalPos?: [number, number, number];
  showExitPortal?: boolean;
  exitPortalPos?: [number, number, number];
}

const FART_PUFFS: [number, number, number][] = [
  [0, 0, 0],
  [-0.25, 0.2, 0.15],
  [0.25, 0.15, -0.15],
  [0, 0.42, 0.1],
];

const SPARK_ANGLES = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i / 8) * Math.PI * 2);

function PortalRing({
  portalRef,
  pos,
}: {
  portalRef: React.RefObject<Group | null>;
  pos: [number, number, number];
}) {
  return (
    <group ref={portalRef} position={pos} rotation={[0, Math.PI / 2, 0]}>
      <mesh>
        <torusGeometry args={[1.05, 0.07, 10, 32]} />
        <meshBasicMaterial color="#f97316" />
      </mesh>
      <mesh>
        <torusGeometry args={[0.92, 0.04, 8, 32]} />
        <meshBasicMaterial color="#fde047" />
      </mesh>
      <mesh>
        <circleGeometry args={[0.9, 24]} />
        <meshBasicMaterial
          color="#fb923c"
          transparent
          opacity={0.28}
          blending={AdditiveBlending}
          depthWrite={false}
          side={2}
        />
      </mesh>
      {SPARK_ANGLES.map((a, idx) => (
        <mesh
          key={idx}
          position={[Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0]}
          rotation={[0, 0, a]}
        >
          <boxGeometry args={[0.24, 0.04, 0.04]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Anime & comedy visual effects:
 * - Spinning Rasengan chakra sphere
 * - Blazing meteor fire aura
 * - Green cartoon fart cloud
 * - Spinning Genjutsu concentric rings
 * - Sparking Doctor Strange sling-ring portals
 */
export function AnimeSlapVFX({
  showRasengan,
  rasenganPos,
  showFireDive,
  firePos,
  showFart,
  fartProgress,
  fartPos,
  showGenjutsu,
  genjutsuPos,
  showEntryPortal = false,
  entryPortalPos = [-0.5, 2.0, 0],
  showExitPortal = false,
  exitPortalPos = [2.3, 2.0, 0],
}: AnimeSlapVFXProps) {
  const rasenganRef = useRef<Group>(null);
  const fireRef = useRef<Group>(null);
  const fartRef = useRef<Group>(null);
  const genjutsuRef = useRef<Group>(null);
  const entryPortalRef = useRef<Group>(null);
  const exitPortalRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (rasenganRef.current && showRasengan) {
      rasenganRef.current.rotation.x = t * 18;
      rasenganRef.current.rotation.y = t * 22;
      rasenganRef.current.scale.setScalar(0.9 + Math.sin(t * 28) * 0.18);
    }
    if (fireRef.current && showFireDive) {
      fireRef.current.rotation.y = t * 14;
      fireRef.current.scale.setScalar(1 + Math.sin(t * 30) * 0.15);
    }
    if (fartRef.current && showFart) {
      fartRef.current.scale.setScalar(0.4 + fartProgress * 1.8);
    }
    if (genjutsuRef.current && showGenjutsu) {
      genjutsuRef.current.rotation.z = t * 8;
    }
    if (entryPortalRef.current && showEntryPortal) {
      entryPortalRef.current.rotation.z = t * 12;
      entryPortalRef.current.scale.setScalar(0.95 + Math.sin(t * 20) * 0.08);
    }
    if (exitPortalRef.current && showExitPortal) {
      exitPortalRef.current.rotation.z = -t * 12;
      exitPortalRef.current.scale.setScalar(0.95 + Math.cos(t * 20) * 0.08);
    }
  });

  return (
    <group>
      {showRasengan && (
        <group ref={rasenganRef} position={rasenganPos}>
          <mesh>
            <sphereGeometry args={[0.32, 16, 12]} />
            <meshBasicMaterial color="#e0f2fe" />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.45, 16, 12]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={0.65}
              blending={AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0, 0]}>
            <torusGeometry args={[0.52, 0.04, 8, 24]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh rotation={[-Math.PI / 3, Math.PI / 4, 0]}>
            <torusGeometry args={[0.52, 0.04, 8, 24]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      )}

      {showFireDive && (
        <group ref={fireRef} position={firePos}>
          <mesh position={[0, 0.8, 0]}>
            <coneGeometry args={[1.1, 2.8, 12, 1, true]} />
            <meshBasicMaterial
              color="#f97316"
              transparent
              opacity={0.7}
              blending={AdditiveBlending}
              depthWrite={false}
              side={2}
            />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <coneGeometry args={[0.75, 2.0, 12, 1, true]} />
            <meshBasicMaterial
              color="#facc15"
              transparent
              opacity={0.85}
              blending={AdditiveBlending}
              depthWrite={false}
              side={2}
            />
          </mesh>
        </group>
      )}

      {showFart && (
        <group ref={fartRef} position={fartPos}>
          {FART_PUFFS.map((p, idx) => (
            <mesh key={idx} position={p}>
              <dodecahedronGeometry args={[0.35, 1]} />
              <meshStandardMaterial
                color="#84cc16"
                emissive="#4d7c0f"
                emissiveIntensity={0.5}
                transparent
                opacity={Math.max(0, 0.9 * (1 - fartProgress))}
              />
            </mesh>
          ))}
        </group>
      )}

      {showGenjutsu && (
        <group ref={genjutsuRef} position={genjutsuPos} rotation={[0, Math.PI / 2, 0]}>
          {[0.6, 1.05, 1.5].map((r, idx) => (
            <mesh key={idx}>
              <torusGeometry args={[r, 0.04, 8, 32]} />
              <meshBasicMaterial color={idx % 2 === 0 ? '#ec4899' : '#a855f7'} />
            </mesh>
          ))}
        </group>
      )}

      {showEntryPortal && (
        <PortalRing portalRef={entryPortalRef} pos={entryPortalPos} />
      )}
      {showExitPortal && (
        <PortalRing portalRef={exitPortalRef} pos={exitPortalPos} />
      )}
    </group>
  );
}
