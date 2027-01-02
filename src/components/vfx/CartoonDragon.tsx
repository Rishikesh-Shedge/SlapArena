import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CartoonDragonProps {
  position?: [number, number, number];
  targetPos?: [number, number, number];
  sneezeProgress?: number | null;
}

const GREEN = '#4cbb17';
const GREEN_DARK = '#2e8b11';
const BELLY = '#fde047';
const ORANGE_SPIKE = '#f97316';
const HORN_CREAM = '#fef3c7';

const DROPLET_OFFSETS: [number, number, number][] = [
  [0, 0.12, 0],
  [-0.22, 0.24, 0.15],
  [0.24, 0.18, -0.12],
  [-0.14, -0.12, -0.18],
  [0.18, -0.08, 0.2],
  [0.04, 0.32, 0.08],
];

/**
 * Low-poly articulated cartoon dragon with idle animation and a 4-phase
 * Sneeze Attack:
 * 1. Build-up (0.00..0.3125 / 1.5s): turn to player, pull head back, close eyes,
 *    nose twitch, chest swell, two "ah... ah..." jerks.
 * 2. Sneeze (0.3125..0.375 / 0.3s): snap forward, open mouth, recoil back,
 *    shoot sneeze cloud + droplets at player.
 * 3. Fall (0.375..0.583 / 1.0s): dragon recovers from recoil.
 * 4. Recovery (0.583..1.00 / 2.0s): dragon rubs nose & looks embarrassed.
 */
export function CartoonDragon({
  position = [-2.35, 3.35, -0.55],
  targetPos = [-1.45, 2.0, 0],
  sneezeProgress = null,
}: CartoonDragonProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const snoutRef = useRef<THREE.Mesh>(null);
  const jawRef = useRef<THREE.Mesh>(null);
  const leftWingRef = useRef<THREE.Group>(null);
  const rightWingRef = useRef<THREE.Group>(null);
  const tail1Ref = useRef<THREE.Group>(null);
  const tail2Ref = useRef<THREE.Group>(null);
  const leftLidRef = useRef<THREE.Mesh>(null);
  const rightLidRef = useRef<THREE.Mesh>(null);
  const blushLeftRef = useRef<THREE.Mesh>(null);
  const blushRightRef = useRef<THREE.Mesh>(null);

  // Fly from attacker side (0..0.16) to hover right in front of the opposite player
  const dir = targetPos[0] >= position[0] ? 1 : -1;
  const hoverPos: [number, number, number] = [
    targetPos[0] - dir * 1.15,
    targetPos[1] + 0.85,
    targetPos[2] + 0.25,
  ];
  const flyT =
    sneezeProgress !== null ? THREE.MathUtils.clamp(sneezeProgress / 0.16, 0, 1) : 1;
  const easedFly = 1 - Math.pow(1 - flyT, 3);
  const currentPos: [number, number, number] =
    sneezeProgress !== null
      ? [
          THREE.MathUtils.lerp(position[0], hoverPos[0], easedFly),
          THREE.MathUtils.lerp(position[1], hoverPos[1], easedFly) +
            Math.sin(flyT * Math.PI) * 0.45,
          THREE.MathUtils.lerp(position[2], hoverPos[2], easedFly),
        ]
      : position;

  const yawToTarget = Math.atan2(
    targetPos[0] - currentPos[0],
    targetPos[2] - currentPos[2],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = sneezeProgress;

    // Reset baseline transforms
    if (rootRef.current) {
      rootRef.current.position.set(0, Math.sin(t * 7.0) * 0.11, 0);
      rootRef.current.rotation.set(0.08 + Math.sin(t * 3.5) * 0.06, 0, 0);
    }
    if (bodyRef.current) bodyRef.current.scale.setScalar(1);
    if (headRef.current) {
      headRef.current.position.set(0, 0.58, 0.72);
      headRef.current.rotation.set(Math.sin(t * 4.2) * 0.08, Math.sin(t * 1.9) * 0.12, 0);
    }
    if (snoutRef.current) snoutRef.current.scale.set(0.92, 0.68, 0.9);
    if (jawRef.current) jawRef.current.scale.set(1, 1, 1);

    const flap = Math.sin(t * 22.0) * 0.72;
    if (leftWingRef.current) {
      leftWingRef.current.rotation.set(0, 0, 0.25 + flap);
    }
    if (rightWingRef.current) {
      rightWingRef.current.rotation.set(0, 0, -0.25 - flap);
    }
    if (tail1Ref.current) tail1Ref.current.rotation.y = Math.sin(t * 4.2) * 0.35;
    if (tail2Ref.current) tail2Ref.current.rotation.y = Math.sin(t * 4.2 - 0.8) * 0.45;

    const blinkCycle = t % 2.8;
    let lidScaleY = blinkCycle > 2.65 ? 1.0 : 0.05;
    let showBlush = false;

    if (p !== null && p >= 0 && p <= 1) {
      if (p < 0.3125) {
        // 1. Build-up (1.5s): pull head back, close eyes, twitch nose, swell chest, two "ah... ah..." jerks
        const k = p / 0.3125;
        const ah1 = Math.exp(-Math.pow((k - 0.38) / 0.08, 2));
        const ah2 = Math.exp(-Math.pow((k - 0.72) / 0.08, 2));
        const jerk = (ah1 + ah2) * 0.22;

        lidScaleY = 1.0;
        if (bodyRef.current) {
          const swell = 1 + k * 0.22 + jerk * 0.2;
          bodyRef.current.scale.set(swell, swell * 0.98, swell);
        }
        if (headRef.current) {
          headRef.current.position.set(0, 0.62 + jerk * 0.35, 0.72 - k * 0.32 - jerk * 0.2);
          headRef.current.rotation.set(-0.38 * k - jerk * 0.6, 0, 0);
        }
        if (snoutRef.current) {
          const twitch = Math.sin(t * 36) * 0.09;
          snoutRef.current.scale.set(0.92 + twitch, 0.68 - twitch * 0.5, 0.9);
        }
      } else if (p < 0.375) {
        // 2. Sneeze (0.3s): head snaps forward, mouth opens wide, dragon recoils back
        const k = (p - 0.3125) / 0.0625;
        lidScaleY = 1.0;
        if (headRef.current) {
          headRef.current.position.set(0, 0.52, 0.4 + k * 0.55);
          headRef.current.rotation.set(0.42 * Math.sin(k * Math.PI), 0, 0);
        }
        if (jawRef.current) {
          jawRef.current.scale.set(1.2, 2.3, 1.3);
        }
        if (rootRef.current) {
          rootRef.current.position.z = -k * 0.55;
          rootRef.current.rotation.x = -0.22 * k;
        }
      } else if (p < 0.583) {
        // 3. Recoil settle while player falls
        const k = (p - 0.375) / 0.208;
        if (rootRef.current) {
          rootRef.current.position.z = -0.55 * (1 - k);
          rootRef.current.rotation.x = -0.22 * (1 - k);
        }
      } else {
        // 4. Recovery (2.0s): rub nose & look embarrassed
        const k = (p - 0.583) / 0.417;
        showBlush = true;
        if (headRef.current) {
          headRef.current.rotation.set(0.18, Math.sin(t * 2.5) * 0.08, 0.22);
        }
        if (rightWingRef.current) {
          const rub = Math.sin(k * Math.PI * 6) * 0.18;
          rightWingRef.current.rotation.set(-1.35 + rub, -0.75, 1.15);
        }
      }
    }

    if (leftLidRef.current) leftLidRef.current.scale.y = lidScaleY;
    if (rightLidRef.current) rightLidRef.current.scale.y = lidScaleY;
    if (blushLeftRef.current) blushLeftRef.current.visible = showBlush;
    if (blushRightRef.current) blushRightRef.current.visible = showBlush;
  });

  // Sneeze cloud + droplets traveling from dragon snout to player during 0.3125..0.41
  const cloudT =
    sneezeProgress !== null && sneezeProgress >= 0.3125 && sneezeProgress <= 0.43
      ? (sneezeProgress - 0.3125) / 0.1175
      : -1;
  const cloudPos: [number, number, number] =
    cloudT >= 0
      ? [
          THREE.MathUtils.lerp(currentPos[0], targetPos[0], Math.min(1, cloudT * 1.4)),
          THREE.MathUtils.lerp(currentPos[1] + 0.15, targetPos[1] + 0.1, Math.min(1, cloudT * 1.4)),
          THREE.MathUtils.lerp(currentPos[2], targetPos[2], Math.min(1, cloudT * 1.4)),
        ]
      : [0, -100, 0];

  const dragonVisible = sneezeProgress === null || sneezeProgress < 0.65;
  const poofAge =
    sneezeProgress !== null && sneezeProgress >= 0.62 && sneezeProgress <= 0.78
      ? (sneezeProgress - 0.62) / 0.16
      : -1;

  return (
    <group>
      {dragonVisible && (
        <group position={currentPos} rotation={[0, yawToTarget, 0]} scale={0.62}>
        <group ref={rootRef}>
          <group ref={bodyRef}>
            {/* Chubby green body */}
            <mesh scale={[0.92, 0.85, 1.15]} castShadow>
              <sphereGeometry args={[0.72, 16, 12]} />
              <meshStandardMaterial color={GREEN} roughness={0.65} flatShading />
            </mesh>

            {/* Yellow belly */}
            <mesh position={[0, -0.18, 0.16]} scale={[0.74, 0.65, 0.92]} castShadow>
              <sphereGeometry args={[0.66, 14, 10]} />
              <meshStandardMaterial color={BELLY} roughness={0.7} flatShading />
            </mesh>
          </group>

          {/* Orange back spikes */}
          {[-0.38, -0.05, 0.28, 0.56].map((zOff, idx) => (
            <mesh
              key={idx}
              position={[0, 0.62 - idx * 0.03, zOff - 0.1]}
              rotation={[-0.25, 0, 0]}
              castShadow
            >
              <coneGeometry args={[0.11, 0.28, 5]} />
              <meshStandardMaterial color={ORANGE_SPIKE} roughness={0.55} flatShading />
            </mesh>
          ))}

          {/* Tiny struggling wings */}
          <group ref={leftWingRef} position={[-0.52, 0.36, -0.05]}>
            <mesh position={[-0.42, 0.18, -0.05]} rotation={[0, 0, 0.35]} castShadow>
              <boxGeometry args={[0.75, 0.06, 0.42]} />
              <meshStandardMaterial color={BELLY} roughness={0.65} flatShading />
            </mesh>
            <mesh position={[-0.42, 0.22, 0.14]} rotation={[0, 0, 0.35]} castShadow>
              <boxGeometry args={[0.78, 0.08, 0.08]} />
              <meshStandardMaterial color={GREEN_DARK} roughness={0.65} flatShading />
            </mesh>
          </group>

          <group ref={rightWingRef} position={[0.52, 0.36, -0.05]}>
            <mesh position={[0.42, 0.18, -0.05]} rotation={[0, 0, -0.35]} castShadow>
              <boxGeometry args={[0.75, 0.06, 0.42]} />
              <meshStandardMaterial color={BELLY} roughness={0.65} flatShading />
            </mesh>
            <mesh position={[0.42, 0.22, 0.14]} rotation={[0, 0, -0.35]} castShadow>
              <boxGeometry args={[0.78, 0.08, 0.08]} />
              <meshStandardMaterial color={GREEN_DARK} roughness={0.65} flatShading />
            </mesh>
          </group>

          {/* Dangling chubby legs */}
          {[-0.36, 0.36].map((lx, idx) => (
            <group key={idx} position={[lx, -0.58, 0.18]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.14, 0.12, 0.34, 8]} />
                <meshStandardMaterial color={GREEN} roughness={0.65} flatShading />
              </mesh>
              <mesh position={[0, -0.18, 0.08]} scale={[1.1, 0.55, 1.4]} castShadow>
                <sphereGeometry args={[0.14, 8, 6]} />
                <meshStandardMaterial color={GREEN_DARK} roughness={0.65} flatShading />
              </mesh>
            </group>
          ))}

          {/* Big expressive head */}
          <group ref={headRef} position={[0, 0.58, 0.72]}>
            <mesh scale={[1.05, 0.95, 1.0]} castShadow>
              <sphereGeometry args={[0.52, 16, 12]} />
              <meshStandardMaterial color={GREEN} roughness={0.65} flatShading />
            </mesh>

            <mesh ref={snoutRef} position={[0, -0.1, 0.45]} scale={[0.92, 0.68, 0.9]} castShadow>
              <sphereGeometry args={[0.38, 12, 10]} />
              <meshStandardMaterial color={GREEN} roughness={0.65} flatShading />
            </mesh>

            {[-0.14, 0.14].map((nx, idx) => (
              <mesh key={idx} position={[nx, 0.04, 0.74]}>
                <sphereGeometry args={[0.055, 8, 6]} />
                <meshStandardMaterial color={GREEN_DARK} roughness={0.7} />
              </mesh>
            ))}

            {/* Mouth + two little buck teeth */}
            <mesh ref={jawRef} position={[0, -0.24, 0.5]}>
              <boxGeometry args={[0.34, 0.12, 0.22]} />
              <meshStandardMaterial color="#450a0a" roughness={0.8} />
            </mesh>
            {[-0.08, 0.08].map((tx, idx) => (
              <mesh key={idx} position={[tx, -0.21, 0.62]} castShadow>
                <coneGeometry args={[0.045, 0.11, 5]} />
                <meshStandardMaterial color="#ffffff" roughness={0.25} />
              </mesh>
            ))}

            {/* Embarrassed blush cheeks */}
            <mesh ref={blushLeftRef} position={[-0.38, -0.08, 0.36]} visible={false}>
              <sphereGeometry args={[0.1, 8, 6]} />
              <meshStandardMaterial color="#fb7185" roughness={0.6} />
            </mesh>
            <mesh ref={blushRightRef} position={[0.38, -0.08, 0.36]} visible={false}>
              <sphereGeometry args={[0.1, 8, 6]} />
              <meshStandardMaterial color="#fb7185" roughness={0.6} />
            </mesh>

            {/* Huge cartoon eyes + blinking eyelids */}
            {[-0.22, 0.22].map((ex, idx) => (
              <group key={idx} position={[ex, 0.22, 0.36]}>
                <mesh>
                  <sphereGeometry args={[0.19, 14, 10]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.2} />
                </mesh>
                <mesh position={[0, 0, 0.14]}>
                  <sphereGeometry args={[0.1, 10, 8]} />
                  <meshStandardMaterial color="#2563eb" roughness={0.25} />
                </mesh>
                <mesh position={[0, 0, 0.19]}>
                  <sphereGeometry args={[0.055, 8, 6]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.2} />
                </mesh>
                <mesh
                  ref={idx === 0 ? leftLidRef : rightLidRef}
                  position={[0, 0.02, 0.04]}
                  scale={[1.08, 0.05, 1.08]}
                >
                  <sphereGeometry args={[0.195, 12, 8]} />
                  <meshStandardMaterial color={GREEN_DARK} roughness={0.65} flatShading />
                </mesh>
              </group>
            ))}

            {/* Small horns */}
            {[-0.22, 0.22].map((hx, idx) => (
              <mesh
                key={idx}
                position={[hx, 0.56, -0.04]}
                rotation={[-0.2, 0, idx === 0 ? 0.22 : -0.22]}
                castShadow
              >
                <coneGeometry args={[0.09, 0.34, 7]} />
                <meshStandardMaterial color={HORN_CREAM} roughness={0.45} flatShading />
              </mesh>
            ))}

            {/* Pointy ears */}
            {[-0.46, 0.46].map((earX, idx) => (
              <mesh
                key={idx}
                position={[earX, 0.28, -0.05]}
                rotation={[0, 0, idx === 0 ? 0.7 : -0.7]}
                castShadow
              >
                <coneGeometry args={[0.11, 0.28, 5]} />
                <meshStandardMaterial color={GREEN_DARK} roughness={0.65} flatShading />
              </mesh>
            ))}
          </group>

          {/* Long swinging segmented tail */}
          <group ref={tail1Ref} position={[0, -0.08, -0.72]}>
            <mesh position={[0, 0, -0.35]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <coneGeometry args={[0.26, 0.75, 8]} />
              <meshStandardMaterial color={GREEN} roughness={0.65} flatShading />
            </mesh>
            <mesh position={[0, 0.22, -0.28]} rotation={[-0.3, 0, 0]}>
              <coneGeometry args={[0.08, 0.2, 5]} />
              <meshStandardMaterial color={ORANGE_SPIKE} roughness={0.55} flatShading />
            </mesh>
            <group ref={tail2Ref} position={[0, 0.02, -0.68]}>
              <mesh position={[0, 0.06, -0.32]} rotation={[Math.PI / 2 + 0.2, 0, 0]} castShadow>
                <coneGeometry args={[0.15, 0.68, 7]} />
                <meshStandardMaterial color={GREEN_DARK} roughness={0.65} flatShading />
              </mesh>
              <mesh position={[0, 0.2, -0.25]} rotation={[-0.3, 0, 0]}>
                <coneGeometry args={[0.06, 0.16, 5]} />
                <meshStandardMaterial color={ORANGE_SPIKE} roughness={0.55} flatShading />
              </mesh>
            </group>
          </group>
        </group>
        </group>
      )}

      {/* POOF smoke cloud when dragon disappears */}
      {poofAge >= 0 && (
        <group position={currentPos} scale={0.7 + poofAge * 1.3}>
          {DROPLET_OFFSETS.map(([px, py, pz], idx) => (
            <mesh key={idx} position={[px * 1.8, py * 1.6, pz * 1.8]}>
              <sphereGeometry args={[0.35, 10, 8]} />
              <meshStandardMaterial
                color="#f8fafc"
                transparent
                opacity={Math.max(0, 1 - poofAge)}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Big sneeze cloud + droplets shooting at the player */}
      {cloudT >= 0 && (
        <group position={cloudPos} scale={0.55 + cloudT * 1.15}>
          <mesh>
            <sphereGeometry args={[0.42, 12, 10]} />
            <meshStandardMaterial
              color="#ecfccb"
              transparent
              opacity={Math.max(0, 1 - cloudT * 0.85)}
              depthWrite={false}
            />
          </mesh>
          {DROPLET_OFFSETS.map(([dx, dy, dz], idx) => (
            <mesh
              key={idx}
              position={[dx * (1 + cloudT), dy * (1 + cloudT), dz * (1 + cloudT)]}
            >
              <sphereGeometry args={[0.11, 8, 6]} />
              <meshStandardMaterial
                color="#bef264"
                transparent
                opacity={Math.max(0, 1 - cloudT * 0.85)}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
