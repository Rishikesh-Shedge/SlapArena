import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';

interface CartoonDragonProps {
  position?: [number, number, number];
}

const GREEN = '#4cbb17';
const GREEN_DARK = '#2e8b11';
const BELLY = '#fde047';
const ORANGE_SPIKE = '#f97316';
const HORN_CREAM = '#fef3c7';

/**
 * Low-poly articulated cartoon dragon with chubby green body, yellow belly,
 * big head, huge blinking eyes, small horns, two buck teeth, tiny fast-flapping wings,
 * orange back spikes, and a swinging segmented tail.
 */
export function CartoonDragon({
  position = [-2.0, 3.2, -0.5],
}: CartoonDragonProps) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Group>(null);
  const rightWingRef = useRef<THREE.Group>(null);
  const tail1Ref = useRef<THREE.Group>(null);
  const tail2Ref = useRef<THREE.Group>(null);
  const leftLidRef = useRef<THREE.Mesh>(null);
  const rightLidRef = useRef<THREE.Mesh>(null);

  // Face toward the fighters at the center of the platform (0, ~2.0, 0)
  const yawToCenter = Math.atan2(0 - position[0], 0 - position[2]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Struggling bob
    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(t * 7.0) * 0.11;
      rootRef.current.rotation.x = 0.08 + Math.sin(t * 3.5) * 0.06;
    }

    // Fast comedic tiny-wing flaps
    const flap = Math.sin(t * 22.0) * 0.72;
    if (leftWingRef.current) leftWingRef.current.rotation.z = 0.25 + flap;
    if (rightWingRef.current) rightWingRef.current.rotation.z = -0.25 - flap;

    // Head bob & curious look
    if (headRef.current) {
      headRef.current.rotation.x = Math.sin(t * 4.2) * 0.08;
      headRef.current.rotation.y = Math.sin(t * 1.9) * 0.12;
    }

    // Segmented tail swing
    if (tail1Ref.current) tail1Ref.current.rotation.y = Math.sin(t * 4.2) * 0.35;
    if (tail2Ref.current) tail2Ref.current.rotation.y = Math.sin(t * 4.2 - 0.8) * 0.45;

    // Blink every ~2.8 seconds
    const blinkCycle = t % 2.8;
    const isBlinking = blinkCycle > 2.65;
    const lidScaleY = isBlinking ? 1.0 : 0.05;
    if (leftLidRef.current) leftLidRef.current.scale.y = lidScaleY;
    if (rightLidRef.current) rightLidRef.current.scale.y = lidScaleY;
  });

  return (
    <group position={position} rotation={[0, yawToCenter, 0]} scale={0.62}>
      <group ref={rootRef}>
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
          {/* Cranium */}
          <mesh scale={[1.05, 0.95, 1.0]} castShadow>
            <sphereGeometry args={[0.52, 16, 12]} />
            <meshStandardMaterial color={GREEN} roughness={0.65} flatShading />
          </mesh>

          {/* Snout */}
          <mesh position={[0, -0.1, 0.45]} scale={[0.92, 0.68, 0.9]} castShadow>
            <sphereGeometry args={[0.38, 12, 10]} />
            <meshStandardMaterial color={GREEN} roughness={0.65} flatShading />
          </mesh>

          {/* Nostrils */}
          {[-0.14, 0.14].map((nx, idx) => (
            <mesh key={idx} position={[nx, 0.04, 0.74]}>
              <sphereGeometry args={[0.055, 8, 6]} />
              <meshStandardMaterial color={GREEN_DARK} roughness={0.7} />
            </mesh>
          ))}

          {/* Mouth interior + tongue + two little buck teeth */}
          <mesh position={[0, -0.24, 0.5]}>
            <boxGeometry args={[0.34, 0.12, 0.22]} />
            <meshStandardMaterial color="#450a0a" roughness={0.8} />
          </mesh>
          {[-0.08, 0.08].map((tx, idx) => (
            <mesh key={idx} position={[tx, -0.21, 0.62]} castShadow>
              <coneGeometry args={[0.045, 0.11, 5]} />
              <meshStandardMaterial color="#ffffff" roughness={0.25} />
            </mesh>
          ))}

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
  );
}
