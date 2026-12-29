import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';

export type CartoonMood = 'cocky' | 'scared' | 'hit' | 'dizzy' | 'ko' | 'victory';

interface CartoonFaceProps {
  mood: CartoonMood;
  headRadius: number;
  cheekColor?: string;
  buckTooth?: boolean;
  grittedTeeth?: boolean;
  cheekRipple?: number;
}

/**
 * Glossy 3D cartoon facial expressions supporting cocky, scared, hit, dizzy,
 * KO (X eyes + tongue out), and victory, plus orbiting birds/stars when dizzy.
 */
export function CartoonFace({
  mood,
  headRadius: r,
  cheekColor = '#fb7185',
  buckTooth = false,
  grittedTeeth = false,
  cheekRipple = 0,
}: CartoonFaceProps) {
  const birdsRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (birdsRef.current && mood === 'dizzy') {
      birdsRef.current.rotation.y = clock.getElapsedTime() * 4.5;
    }
  });

  const zFace = r * 0.9;
  const eyeX = r * 0.34;
  const eyeY = r * 0.1;
  const eyeR = r * 0.22;

  const isKO = mood === 'ko';
  const isHit = mood === 'hit';
  const isScared = mood === 'scared';
  const isDizzy = mood === 'dizzy';

  return (
    <group>
      {/* Eyes */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * eyeX, eyeY, zFace]}>
          {isKO ? (
            /* X eyes for KO */
            <group>
              <mesh rotation={[0, 0, Math.PI / 4]}>
                <boxGeometry args={[eyeR * 1.5, eyeR * 0.35, 0.03]} />
                <meshBasicMaterial color="#0f172a" />
              </mesh>
              <mesh rotation={[0, 0, -Math.PI / 4]}>
                <boxGeometry args={[eyeR * 1.5, eyeR * 0.35, 0.03]} />
                <meshBasicMaterial color="#0f172a" />
              </mesh>
            </group>
          ) : isHit ? (
            /* Squeezed > < pain eyes */
            <mesh scale={[1.15, 0.22, 0.7]}>
              <sphereGeometry args={[eyeR, 12, 8]} />
              <meshStandardMaterial color="#0f172a" roughness={0.3} />
            </mesh>
          ) : (
            <group
              scale={[
                isScared ? 1.35 : 1.05,
                isScared ? 1.45 : mood === 'victory' ? 1.15 : 1.05,
                0.72,
              ]}
            >
              <mesh>
                <sphereGeometry args={[eyeR, 16, 12]} />
                <meshStandardMaterial color="#ffffff" roughness={0.18} />
              </mesh>
              <mesh
                position={[
                  isDizzy ? -side * eyeR * 0.2 : 0,
                  isDizzy ? side * eyeR * 0.15 : 0,
                  eyeR * 0.66,
                ]}
                scale={isScared ? 0.55 : 1}
              >
                <sphereGeometry args={[eyeR * 0.56, 12, 10]} />
                <meshStandardMaterial color="#2563eb" roughness={0.22} />
              </mesh>
              <mesh
                position={[
                  isDizzy ? -side * eyeR * 0.2 : 0,
                  isDizzy ? side * eyeR * 0.15 : 0,
                  eyeR * 0.88,
                ]}
                scale={isScared ? 0.55 : 1}
              >
                <sphereGeometry args={[eyeR * 0.32, 10, 8]} />
                <meshStandardMaterial color="#0f172a" roughness={0.15} />
              </mesh>
              <mesh position={[eyeR * 0.22, eyeR * 0.22, eyeR * 0.96]}>
                <sphereGeometry args={[eyeR * 0.15, 8, 6]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* Eyebrows */}
      {[-1, 1].map((side) => {
        const tilt = isScared ? -0.32 : isHit ? 0.38 : mood === 'cocky' ? 0.18 : 0.05;
        const browY = isScared ? r * 0.32 : r * 0.23;
        return (
          <mesh
            key={`brow-${side}`}
            position={[side * eyeX, browY + eyeY, zFace * 1.03]}
            rotation={[0, side * -0.18, side * -tilt]}
          >
            <capsuleGeometry args={[r * 0.055, r * 0.2, 6, 8]} />
            <meshStandardMaterial color="#27272a" roughness={0.5} />
          </mesh>
        );
      })}

      {/* Rosy Cheeks with Ripple */}
      {[-1, 1].map((side) => (
        <mesh
          key={`cheek-${side}`}
          position={[
            side * r * 0.52,
            -r * 0.14 + cheekRipple * 0.03,
            zFace * 0.82,
          ]}
          scale={[
            1 + Math.abs(cheekRipple) * 0.35,
            0.8 - Math.abs(cheekRipple) * 0.15,
            0.65,
          ]}
        >
          <sphereGeometry args={[r * 0.17, 12, 10]} />
          <meshStandardMaterial color={cheekColor} roughness={0.55} />
        </mesh>
      ))}

      {/* Mouth */}
      <group position={[0, -r * 0.34, zFace * 0.96]}>
        {isKO ? (
          /* KO: open mouth + tongue hanging out */
          <group>
            <mesh scale={[1.1, 0.9, 0.6]}>
              <torusGeometry args={[r * 0.14, r * 0.045, 8, 16]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.4} />
            </mesh>
            <mesh
              position={[r * 0.05, -r * 0.13, r * 0.08]}
              rotation={[0.55, 0, -0.25]}
              scale={[0.85, 1.35, 0.45]}
            >
              <sphereGeometry args={[r * 0.13, 12, 10]} />
              <meshStandardMaterial color="#fb7185" roughness={0.35} />
            </mesh>
          </group>
        ) : isScared ? (
          <mesh scale={[0.9, 1.3, 0.6]}>
            <torusGeometry args={[r * 0.13, r * 0.048, 8, 16]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.4} />
          </mesh>
        ) : grittedTeeth ? (
          <mesh>
            <boxGeometry args={[r * 0.44, r * 0.14, r * 0.06]} />
            <meshStandardMaterial color="#ffffff" roughness={0.25} />
          </mesh>
        ) : (
          <group>
            <mesh rotation={[0.15, 0, Math.PI]}>
              <torusGeometry args={[r * 0.21, r * 0.045, 8, 16, Math.PI]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.4} />
            </mesh>
            {buckTooth && (
              <mesh position={[0, -r * 0.04, r * 0.03]}>
                <boxGeometry args={[r * 0.14, r * 0.11, r * 0.04]} />
                <meshStandardMaterial color="#ffffff" roughness={0.2} />
              </mesh>
            )}
          </group>
        )}
      </group>

      {/* Dizzy circling birds / stars */}
      {isDizzy && (
        <group ref={birdsRef} position={[0, r * 1.28, 0]}>
          {[0, 1, 2].map((idx) => {
            const angle = (idx / 3) * Math.PI * 2;
            return (
              <mesh
                key={idx}
                position={[
                  Math.cos(angle) * r * 1.05,
                  Math.sin(angle * 2) * 0.06,
                  Math.sin(angle) * r * 1.05,
                ]}
              >
                <octahedronGeometry args={[0.075, 0]} />
                <meshBasicMaterial color="#facc15" />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
}
