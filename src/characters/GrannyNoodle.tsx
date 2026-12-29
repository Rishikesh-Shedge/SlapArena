import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  CanvasTexture,
  CatmullRomCurve3,
  LatheGeometry,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';
import type { Group, Mesh } from 'three';
import type { MoveType } from '../gameplay/powerMeterConfig';
import { CartoonFace, type CartoonMood } from './CartoonFace';

export type GrannyAnimState =
  | 'idle'
  | 'attackMove'
  | 'hitLight'
  | 'hitMedium'
  | 'hitHeavy'
  | 'hitPancake'
  | 'hitToing'
  | 'koFall'
  | 'koDown'
  | 'victory';

interface GrannyNoodleProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  mood?: CartoonMood;
  animState?: GrannyAnimState;
  animProgress?: number;
  moveType?: MoveType;
  powerScale?: number;
  facingDir?: 1 | -1;
}

/**
 * Granny Noodle: Pink polka-dot A-line dress, lavender hair bun, golden round glasses,
 * buck-tooth smile, and an elastic noodle arm with guaranteed-visible wrist/hand.
 */
export function GrannyNoodle({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  mood = 'cocky',
  animState = 'idle',
  animProgress = 0,
  moveType = 'spaceMeteor',
  powerScale = 1,
  facingDir = 1,
}: GrannyNoodleProps) {
  const pelvisRef = useRef<Group>(null);
  const torsoRef = useRef<Group>(null);
  const headRef = useRef<Group>(null);
  const backArmRef = useRef<Group>(null);
  const leftLegRef = useRef<Group>(null);
  const rightLegRef = useRef<Group>(null);
  const noodleMeshRef = useRef<Mesh>(null);
  const noodleHandRef = useRef<Group>(null);
  const [cheekRipple, setCheekRipple] = useState(0);

  const { dressGeo, dressTex } = useMemo(() => {
    const pts = [
      new Vector2(0.01, 0),
      new Vector2(0.42, 0.02),
      new Vector2(0.36, 0.25),
      new Vector2(0.28, 0.55),
      new Vector2(0.22, 0.78),
      new Vector2(0.11, 0.85),
    ];
    const geo = new LatheGeometry(pts, 24);

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#f472b6';
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#ffffff';
    for (let y = 24; y < 256; y += 48) {
      for (let x = y % 96 === 24 ? 24 : 48; x < 256; x += 48) {
        g.beginPath();
        g.arc(x, y, 10, 0, Math.PI * 2);
        g.fill();
      }
    }
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    return { dressGeo: geo, dressTex: tex };
  }, []);

  useEffect(() => {
    return () => {
      dressGeo.dispose();
      dressTex.dispose();
    };
  }, [dressGeo, dressTex]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pelvis = pelvisRef.current;
    const torso = torsoRef.current;
    const head = headRef.current;
    const handGrp = noodleHandRef.current;
    if (!pelvis || !torso || !head || !handGrp) return;

    pelvis.position.set(0, 0.65, 0);
    pelvis.rotation.set(0, 0, 0);
    pelvis.scale.set(1, 1, 1);
    torso.rotation.set(0, 0, 0);
    torso.scale.set(1, 1, 1);
    head.rotation.set(0, 0, 0);
    handGrp.scale.set(1, 1, 1);
    if (backArmRef.current) backArmRef.current.rotation.set(0, 0, 0);
    if (leftLegRef.current) leftLegRef.current.rotation.set(0, 0, 0);
    if (rightLegRef.current) rightLegRef.current.rotation.set(0, 0, 0);

    let handEnd = new Vector3(0.28, 0.2, 0.22);
    let mid1 = new Vector3(0.32, 0.45, 0.18);
    let mid2 = new Vector3(0.34, 0.3, 0.25);

    if (animState === 'idle') {
      const sway = Math.sin(t * 2.2);
      pelvis.position.y = 0.65 + Math.abs(sway) * 0.025;
      torso.rotation.z = sway * 0.04;
      head.rotation.y = Math.sin(t * 1.4) * 0.08;
      handEnd = new Vector3(0.28 + sway * 0.05, 0.18, 0.25);
    } else if (animState === 'attackMove') {
      const p = animProgress;
      if (moveType === 'spaceMeteor') {
        const peakY = 8.0 + 36.0 * powerScale;
        if (p < 0.1) {
          const k = p / 0.1;
          pelvis.position.y = 0.65 - k * 0.25;
          pelvis.scale.set(1 + k * 0.3, 1 - k * 0.34, 1 + k * 0.3);
          pelvis.position.x = Math.sin(t * 60) * 0.07;
        } else if (p < 0.28) {
          const k = 1 - Math.pow(1 - (p - 0.1) / 0.18, 3);
          pelvis.position.y = 0.65 + k * peakY;
          pelvis.scale.set(0.8, 1.38, 0.8);
        } else if (p < 0.5) {
          const k = (p - 0.28) / 0.22;
          pelvis.position.y = 0.65 + peakY + Math.sin(k * Math.PI) * 0.8;
          handEnd = new Vector3(0.38, 1.25 + Math.sin(k * 20) * 0.25, 0.3);
        } else if (p < 0.72) {
          const k = Math.pow((p - 0.5) / 0.22, 2.2);
          pelvis.position.set(0, 0.65 + (1 - k) * peakY, k * 2.02);
          pelvis.rotation.x = 0.5;
          handEnd = new Vector3(0.08, 0.78, 0.62);
        } else if (p < 0.85) {
          const k = 1 - Math.pow(1 - (p - 0.72) / 0.13, 4);
          pelvis.position.set(0, 0.65, 2.02);
          torso.rotation.y = -0.7 + k * 1.45;
          handEnd = new Vector3(0.04, 0.82, 0.66);
        } else {
          const k = (p - 0.85) / 0.15;
          pelvis.position.set(0, 0.65, (1 - k) * 2.02);
        }
      } else if (moveType === 'timeSnap') {
        if (p < 0.16) {
          // Raise hand & snap!
          handEnd = new Vector3(0.25, 1.35, 0.25);
        } else if (p < 0.48) {
          // Calmly walk over to frozen target
          const k = (p - 0.16) / 0.32;
          pelvis.position.z = k * 2.02;
          pelvis.position.y = 0.65 + Math.abs(Math.sin(k * Math.PI * 4)) * 0.08;
        } else if (p < 0.6) {
          // Slap frozen target
          const k = (p - 0.48) / 0.12;
          pelvis.position.z = 2.02;
          torso.rotation.y = -0.5 + k * 1.1;
          handEnd = new Vector3(0.04, 0.82, 0.66);
        } else if (p < 0.84) {
          // Walk back & snap again!
          const k = (p - 0.6) / 0.24;
          pelvis.position.z = (1 - k) * 2.02;
          if (k > 0.75) handEnd = new Vector3(0.25, 1.35, 0.25);
        }
      } else if (moveType === 'magicPortal') {
        if (p < 0.22) {
          const spin = p * Math.PI * 12;
          handEnd = new Vector3(0.2 + Math.cos(spin) * 0.25, 0.8 + Math.sin(spin) * 0.25, 0.45);
          if (backArmRef.current) backArmRef.current.rotation.x = -1.2;
        } else if (p < 0.44) {
          const k = (p - 0.22) / 0.22;
          pelvis.position.z = k * 0.95;
          pelvis.scale.setScalar(Math.max(0.15, 1 - k * 0.85));
        } else if (p < 0.62) {
          const k = (p - 0.44) / 0.18;
          pelvis.position.z = 3.75;
          pelvis.rotation.y = Math.PI;
          pelvis.scale.setScalar(0.15 + k * 0.85);
        } else if (p < 0.78) {
          const k = 1 - Math.pow(1 - (p - 0.62) / 0.16, 3);
          pelvis.position.z = 3.75 - k * 0.25;
          pelvis.rotation.y = Math.PI;
          torso.rotation.y = -0.5 + k * 1.1;
          handEnd = new Vector3(0.05, 0.82, 0.68);
        } else {
          const k = (p - 0.78) / 0.22;
          pelvis.position.set(0, 0.65 + Math.sin(k * Math.PI) * 1.2, (1 - k) * 3.5);
          pelvis.rotation.y = (1 - k) * Math.PI;
        }
      } else if (moveType === 'tornadoDrill') {
        if (p < 0.35) {
          const k = p / 0.35;
          pelvis.rotation.y = k * Math.PI * 10;
          pelvis.position.y = 0.65 - k * 0.9;
        } else if (p < 0.62) {
          const k = (p - 0.35) / 0.27;
          pelvis.position.set(0, -0.25 + k * 0.9, 3.65);
          pelvis.rotation.y = Math.PI + k * Math.PI * 6;
        } else {
          const k = (p - 0.62) / 0.38;
          pelvis.position.set(0, 0.65, (1 - k) * 3.65);
          pelvis.rotation.y = (1 - k) * Math.PI;
          handEnd = new Vector3(0.05, 0.82, 0.66);
        }
      } else if (moveType === 'humanSlingshot') {
        if (p < 0.45) {
          const k = p / 0.45;
          pelvis.position.z = -k * 1.4;
          torso.rotation.x = -0.35 * k;
        } else if (p < 0.72) {
          const k = 1 - Math.pow(1 - (p - 0.45) / 0.27, 4);
          pelvis.position.set(0, 0.65 + Math.sin(k * Math.PI) * 0.9, -1.4 + k * 3.42);
          handEnd = new Vector3(0.04, 0.82, 0.66);
        } else {
          const k = (p - 0.72) / 0.28;
          pelvis.position.z = (1 - k) * 2.02;
        }
      } else if (moveType === 'smoothDancer') {
        if (p < 0.55) {
          // Spin, moonwalk, toe stand
          pelvis.rotation.y = p * Math.PI * 8;
          pelvis.position.z = Math.sin(p * Math.PI * 2) * 0.4;
          pelvis.position.y = 0.65 + (p > 0.35 ? 0.22 : 0);
        } else if (p < 0.8) {
          const k = (p - 0.55) / 0.25;
          pelvis.position.z = k * 2.02;
          handEnd = new Vector3(0.04, 0.82, 0.66);
        } else {
          const k = (p - 0.8) / 0.2;
          pelvis.position.z = (1 - k) * 2.02;
        }
      } else if (moveType === 'shadowClones') {
        if (p < 0.42) {
          pelvis.position.y = 0.65 + Math.sin((p / 0.42) * Math.PI) * 2.1;
          pelvis.rotation.x = -(p / 0.42) * Math.PI * 2;
        } else {
          const k = (p - 0.42) / 0.58;
          pelvis.position.z = Math.sin(k * Math.PI) * 2.02;
          handEnd = new Vector3(0.04, 0.82, 0.66);
        }
      } else {
        // Dragon Sneeze: wind up during sneeze, finish slap
        const k = Math.sin(p * Math.PI);
        pelvis.position.z = k * 2.02;
        handEnd = new Vector3(0.04, 0.82, k > 0.5 ? 0.66 : 0.25);
      }
    } else if (animState === 'hitLight') {
      const bell = Math.sin(animProgress * Math.PI);
      head.rotation.z = Math.sin(t * 22) * 0.28 * bell;
      head.rotation.y = -0.4 * bell;
      setCheekRipple(Math.sin(t * 32) * bell);
    } else if (animState === 'hitMedium') {
      const bell = Math.sin(animProgress * Math.PI);
      pelvis.position.z = -0.55 * bell;
      pelvis.rotation.y = animProgress * Math.PI * 2;
      torso.rotation.x = -0.3 * bell;
      setCheekRipple(Math.sin(t * 34) * bell);
    } else if (animState === 'hitHeavy') {
      // Spin, two bounces, land flat, stand up wobbling
      if (animProgress < 0.45) {
        const k = animProgress / 0.45;
        pelvis.position.set(0, 0.65 + Math.sin(k * Math.PI) * 1.5, -k * 1.2);
        pelvis.rotation.y = k * Math.PI * 4;
        pelvis.rotation.x = -k * (Math.PI / 2);
      } else if (animProgress < 0.78) {
        const k = (animProgress - 0.45) / 0.33;
        const bounce = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * 0.55;
        pelvis.position.set(0, 0.24 + bounce, -1.2);
        pelvis.rotation.x = -Math.PI / 2;
      } else {
        const k = (animProgress - 0.78) / 0.22;
        pelvis.position.set(0, 0.24 + k * 0.41, -(1 - k) * 1.2);
        pelvis.rotation.x = -(1 - k) * (Math.PI / 2);
        head.rotation.z = Math.sin(t * 16) * 0.25;
      }
      setCheekRipple(Math.sin(t * 36) * (1 - animProgress));
    } else if (animState === 'hitToing') {
      // Funny spring TOING! bounce-stretch-wobble then fall flat
      if (animProgress < 0.55) {
        const k = animProgress / 0.55;
        const spring = Math.sin(k * Math.PI * 3);
        pelvis.position.y = 0.65 + Math.abs(spring) * 0.85 * (1 - k * 0.4);
        pelvis.scale.set(
          1 - spring * 0.28,
          1 + spring * 0.35,
          1 - spring * 0.28,
        );
        head.rotation.z = spring * 0.45;
      } else {
        const k = (animProgress - 0.55) / 0.45;
        pelvis.position.set(0, 0.24 + Math.abs(Math.sin(k * Math.PI)) * 0.3 * (1 - k), 0.6 * k);
        pelvis.rotation.x = Math.PI / 2;
      }
    } else if (animState === 'hitPancake') {
      const flat = Math.sin(animProgress * Math.PI);
      pelvis.scale.set(1 + flat * 0.55, Math.max(0.16, 1 - flat * 0.84), 1 + flat * 0.55);
      pelvis.position.y = 0.65 * Math.max(0.2, 1 - flat * 0.8);
    } else if (animState === 'koFall') {
      if (animProgress < 0.6) {
        const k = animProgress / 0.6;
        pelvis.position.set(0, 0.65 + Math.sin(k * Math.PI) * 1.6 - k * 0.4, -k * 1.1);
        pelvis.rotation.x = -k * (Math.PI / 2);
      } else {
        const k = (animProgress - 0.6) / 0.4;
        const bounce = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * 0.45;
        pelvis.position.set(0, 0.24 + bounce, -1.1);
        pelvis.rotation.x = -Math.PI / 2;
      }
    } else if (animState === 'koDown') {
      pelvis.position.set(0, 0.24, -1.1);
      pelvis.rotation.x = -Math.PI / 2;
    } else if (animState === 'victory') {
      const jump = Math.abs(Math.sin(t * 5.2)) * 0.24;
      pelvis.position.y = 0.65 + jump;
      torso.rotation.z = Math.sin(t * 5.2) * 0.14;
      if (backArmRef.current) backArmRef.current.rotation.z = -2.4;
      handEnd = new Vector3(0.35, 1.15, 0.2);
    }

    if (
      animState !== 'hitLight' &&
      animState !== 'hitMedium' &&
      animState !== 'hitHeavy' &&
      cheekRipple !== 0
    ) {
      setCheekRipple(0);
    }

    if (noodleMeshRef.current && noodleHandRef.current) {
      const start = new Vector3(0.24 * facingDir, 0.72, 0);
      const curve = new CatmullRomCurve3([
        start,
        new Vector3(mid1.x * facingDir, mid1.y, mid1.z),
        new Vector3(mid2.x * facingDir, mid2.y, mid2.z),
        new Vector3(handEnd.x * facingDir, handEnd.y, handEnd.z),
      ]);
      const nextGeo = new TubeGeometry(curve, 24, 0.045, 8, false);
      noodleMeshRef.current.geometry.dispose();
      noodleMeshRef.current.geometry = nextGeo;
      noodleHandRef.current.position.set(
        handEnd.x * facingDir,
        handEnd.y,
        handEnd.z,
      );
    }
  });

  return (
    <group position={position} rotation={rotation}>
      <group ref={pelvisRef} position={[0, 0.65, 0]}>
        <group ref={torsoRef}>
          <mesh geometry={dressGeo} castShadow receiveShadow frustumCulled={false}>
            <meshStandardMaterial map={dressTex} roughness={0.48} />
          </mesh>

          <mesh position={[0, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.14, 0.032, 8, 18]} />
            <meshStandardMaterial color="#ffffff" roughness={0.4} />
          </mesh>

          <group ref={headRef} position={[0, 1.16, 0]}>
            <mesh castShadow receiveShadow frustumCulled={false}>
              <sphereGeometry args={[0.33, 24, 20]} />
              <meshStandardMaterial color="#ffd6ba" roughness={0.45} />
            </mesh>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.32, 0, 0]}>
                <sphereGeometry args={[0.065, 10, 8]} />
                <meshStandardMaterial color="#ffd6ba" roughness={0.45} />
              </mesh>
            ))}
            <mesh position={[0, 0.1, -0.05]} scale={[1.05, 0.9, 1.02]} castShadow>
              <sphereGeometry args={[0.31, 18, 14]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.42, -0.04]} castShadow>
              <sphereGeometry args={[0.16, 16, 12]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
            </mesh>
            <group position={[0, 0.03, 0.31]}>
              {[-1, 1].map((side) => (
                <mesh key={side} position={[side * 0.115, 0, 0]}>
                  <torusGeometry args={[0.095, 0.016, 8, 20]} />
                  <meshStandardMaterial color="#facc15" metalness={0.5} roughness={0.25} />
                </mesh>
              ))}
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.012, 0.012, 0.07, 8]} />
                <meshStandardMaterial color="#facc15" metalness={0.5} roughness={0.25} />
              </mesh>
            </group>
            <CartoonFace
              mood={mood}
              headRadius={0.33}
              buckTooth
              cheekRipple={cheekRipple}
            />
          </group>

          <group ref={backArmRef} position={[-0.24 * facingDir, 0.72, 0]}>
            <mesh position={[0, -0.22, 0]} castShadow frustumCulled={false}>
              <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
              <meshStandardMaterial color="#f472b6" roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.45, 0]} castShadow frustumCulled={false}>
              <sphereGeometry args={[0.1, 12, 10]} />
              <meshStandardMaterial color="#ffd6ba" roughness={0.45} />
            </mesh>
          </group>

          <mesh ref={noodleMeshRef} castShadow frustumCulled={false}>
            <tubeGeometry
              args={[
                new CatmullRomCurve3([
                  new Vector3(0.24 * facingDir, 0.72, 0),
                  new Vector3(0.3 * facingDir, 0.45, 0.15),
                  new Vector3(0.28 * facingDir, 0.2, 0.22),
                ]),
                16,
                0.045,
                8,
                false,
              ]}
            />
            <meshStandardMaterial color="#ffd6ba" roughness={0.45} />
          </mesh>
          <group
            ref={noodleHandRef}
            position={[0.28 * facingDir, 0.2, 0.22]}
            renderOrder={2}
          >
            <mesh scale={[1.1, 1.2, 0.7]} castShadow frustumCulled={false}>
              <sphereGeometry args={[0.13, 14, 12]} />
              <meshStandardMaterial color="#ffd6ba" roughness={0.45} />
            </mesh>
          </group>
        </group>

        <group ref={leftLegRef} position={[-0.14, 0, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <capsuleGeometry args={[0.055, 0.46, 6, 10]} />
            <meshStandardMaterial color="#ffd6ba" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.58, 0.05]} scale={[1, 0.65, 1.4]} castShadow>
            <sphereGeometry args={[0.11, 12, 10]} />
            <meshStandardMaterial color="#8b5cf6" roughness={0.3} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.14, 0, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <capsuleGeometry args={[0.055, 0.46, 6, 10]} />
            <meshStandardMaterial color="#ffd6ba" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.58, 0.05]} scale={[1, 0.65, 1.4]} castShadow>
            <sphereGeometry args={[0.11, 12, 10]} />
            <meshStandardMaterial color="#8b5cf6" roughness={0.3} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
