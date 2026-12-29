import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  CanvasTexture,
  LatheGeometry,
  SRGBColorSpace,
  Vector2,
} from 'three';
import type { Group } from 'three';
import type { MoveType } from '../gameplay/powerMeterConfig';
import { CartoonFace, type CartoonMood } from './CartoonFace';

export type TankAnimState =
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

interface TinyTankProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  mood?: CartoonMood;
  animState?: TankAnimState;
  animProgress?: number;
  moveType?: MoveType;
  powerScale?: number;
}

/**
 * Tiny Tank: Absurdly massive red muscular torso, yellow belt, huge fists attached
 * as children of the wrist bones (frustumCulled=false), and a tiny blonde head.
 */
export function TinyTank({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  mood = 'cocky',
  animState = 'idle',
  animProgress = 0,
  moveType = 'spaceMeteor',
  powerScale = 1,
}: TinyTankProps) {
  const pelvisRef = useRef<Group>(null);
  const torsoRef = useRef<Group>(null);
  const headRef = useRef<Group>(null);
  const leftArmRef = useRef<Group>(null);
  const rightArmRef = useRef<Group>(null);
  const rightWristRef = useRef<Group>(null);
  const [cheekRipple, setCheekRipple] = useState(0);

  const { torsoGeo, torsoTex } = useMemo(() => {
    const pts = [
      new Vector2(0.01, 0),
      new Vector2(0.32, 0.04),
      new Vector2(0.42, 0.3),
      new Vector2(0.58, 0.65),
      new Vector2(0.62, 0.85),
      new Vector2(0.46, 0.98),
      new Vector2(0.14, 1.04),
    ];
    const geo = new LatheGeometry(pts, 24);

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d')!;
    g.fillStyle = '#ef4444';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#7f1d1d';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(64, 90);
    g.quadraticCurveTo(96, 110, 128, 92);
    g.quadraticCurveTo(160, 110, 192, 90);
    g.moveTo(128, 108);
    g.lineTo(128, 195);
    g.moveTo(100, 138);
    g.lineTo(156, 138);
    g.moveTo(104, 168);
    g.lineTo(152, 168);
    g.stroke();

    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    return { torsoGeo: geo, torsoTex: tex };
  }, []);

  useEffect(() => {
    return () => {
      torsoGeo.dispose();
      torsoTex.dispose();
    };
  }, [torsoGeo, torsoTex]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pelvis = pelvisRef.current;
    const torso = torsoRef.current;
    const head = headRef.current;
    const leftArm = leftArmRef.current;
    const rightArm = rightArmRef.current;
    const rightWrist = rightWristRef.current;
    if (!pelvis || !torso || !head || !leftArm || !rightArm || !rightWrist) return;

    pelvis.position.set(0, 0.72, 0);
    pelvis.rotation.set(0, 0, 0);
    pelvis.scale.set(1, 1, 1);
    torso.rotation.set(0, 0, 0);
    torso.scale.set(1, 1, 1);
    head.rotation.set(0, 0, 0);
    leftArm.rotation.set(0, 0, 0.25);
    rightArm.rotation.set(0, 0, -0.25);
    rightArm.scale.set(1, 1, 1);
    rightWrist.scale.set(1, 1, 1);

    if (animState === 'idle') {
      const breath = Math.sin(t * 2.1);
      pelvis.position.y = 0.72 + breath * 0.02;
      torso.scale.set(1 + breath * 0.02, 1, 1 + breath * 0.02);
      leftArm.rotation.z = 0.28 + breath * 0.04;
      rightArm.rotation.z = -0.28 - breath * 0.04;
    } else if (animState === 'attackMove') {
      const p = animProgress;
      if (moveType === 'spaceMeteor') {
        const peakY = 8.0 + 36.0 * powerScale;
        if (p < 0.1) {
          const k = p / 0.1;
          pelvis.position.y = 0.72 - k * 0.28;
          pelvis.scale.set(1 + k * 0.3, 1 - k * 0.34, 1 + k * 0.3);
          pelvis.position.x = Math.sin(t * 60) * 0.07;
        } else if (p < 0.28) {
          const k = 1 - Math.pow(1 - (p - 0.1) / 0.18, 3);
          pelvis.position.y = 0.72 + k * peakY;
          pelvis.scale.set(0.8, 1.38, 0.8);
          leftArm.rotation.z = 2.4;
          rightArm.rotation.z = -2.4;
        } else if (p < 0.5) {
          const k = (p - 0.28) / 0.22;
          pelvis.position.y = 0.72 + peakY + Math.sin(k * Math.PI) * 0.8;
          leftArm.rotation.z = 2.4 + Math.sin(k * 20) * 0.35;
          rightArm.rotation.z = -2.2;
        } else if (p < 0.72) {
          const k = Math.pow((p - 0.5) / 0.22, 2.2);
          pelvis.position.set(0, 0.72 + (1 - k) * peakY, k * 1.94);
          pelvis.rotation.x = 0.45;
          rightArm.rotation.x = -1.2;
        } else if (p < 0.85) {
          const k = 1 - Math.pow(1 - (p - 0.72) / 0.13, 4);
          pelvis.position.set(0, 0.72, 1.94);
          torso.rotation.y = -0.6 + k * 1.35;
          rightArm.rotation.x = -1.45;
          rightArm.rotation.y = -0.5 + k * 1.25;
        } else {
          const k = (p - 0.85) / 0.15;
          pelvis.position.set(0, 0.72, (1 - k) * 1.94);
        }
      } else if (moveType === 'timeSnap') {
        if (p < 0.16) {
          rightArm.rotation.x = -2.2;
        } else if (p < 0.48) {
          const k = (p - 0.16) / 0.32;
          pelvis.position.z = k * 1.94;
          pelvis.position.y = 0.72 + Math.abs(Math.sin(k * Math.PI * 4)) * 0.08;
        } else if (p < 0.6) {
          const k = (p - 0.48) / 0.12;
          pelvis.position.z = 1.94;
          torso.rotation.y = -0.5 + k * 1.1;
          rightArm.rotation.x = -1.45;
        } else if (p < 0.84) {
          const k = (p - 0.6) / 0.24;
          pelvis.position.z = (1 - k) * 1.94;
          if (k > 0.75) rightArm.rotation.x = -2.2;
        }
      } else if (moveType === 'magicPortal') {
        if (p < 0.22) {
          const spin = p * Math.PI * 12;
          leftArm.rotation.x = -1.2;
          rightArm.rotation.x = -1.2 + Math.sin(spin) * 0.3;
          rightArm.rotation.z = -0.3 + Math.cos(spin) * 0.3;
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
          rightArm.rotation.x = -1.45;
        } else {
          const k = (p - 0.78) / 0.22;
          pelvis.position.set(0, 0.72 + Math.sin(k * Math.PI) * 1.2, (1 - k) * 3.5);
          pelvis.rotation.y = (1 - k) * Math.PI;
        }
      } else if (moveType === 'tornadoDrill') {
        if (p < 0.35) {
          const k = p / 0.35;
          pelvis.rotation.y = k * Math.PI * 10;
          pelvis.position.y = 0.72 - k * 0.9;
        } else if (p < 0.62) {
          const k = (p - 0.35) / 0.27;
          pelvis.position.set(0, -0.18 + k * 0.9, 3.65);
          pelvis.rotation.y = Math.PI + k * Math.PI * 6;
        } else {
          const k = (p - 0.62) / 0.38;
          pelvis.position.set(0, 0.72, (1 - k) * 3.65);
          pelvis.rotation.y = (1 - k) * Math.PI;
          rightArm.rotation.x = -1.45;
        }
      } else if (moveType === 'humanSlingshot') {
        if (p < 0.45) {
          const k = p / 0.45;
          pelvis.position.z = -k * 1.4;
          torso.rotation.x = -0.35 * k;
        } else if (p < 0.72) {
          const k = 1 - Math.pow(1 - (p - 0.45) / 0.27, 4);
          pelvis.position.set(0, 0.72 + Math.sin(k * Math.PI) * 0.9, -1.4 + k * 3.34);
          rightArm.rotation.x = -1.45;
        } else {
          const k = (p - 0.72) / 0.28;
          pelvis.position.z = (1 - k) * 1.94;
        }
      } else if (moveType === 'smoothDancer') {
        if (p < 0.55) {
          pelvis.rotation.y = p * Math.PI * 8;
          pelvis.position.z = Math.sin(p * Math.PI * 2) * 0.4;
          pelvis.position.y = 0.72 + (p > 0.35 ? 0.22 : 0);
        } else if (p < 0.8) {
          const k = (p - 0.55) / 0.25;
          pelvis.position.z = k * 1.94;
          rightArm.rotation.x = -1.45;
        } else {
          const k = (p - 0.8) / 0.2;
          pelvis.position.z = (1 - k) * 1.94;
        }
      } else if (moveType === 'shadowClones') {
        if (p < 0.42) {
          pelvis.position.y = 0.72 + Math.sin((p / 0.42) * Math.PI) * 2.1;
          pelvis.rotation.x = -(p / 0.42) * Math.PI * 2;
        } else {
          const k = (p - 0.42) / 0.58;
          pelvis.position.z = Math.sin(k * Math.PI) * 1.94;
          rightArm.rotation.x = -1.45;
        }
      } else {
        const k = Math.sin(p * Math.PI);
        pelvis.position.z = k * 1.94;
        rightArm.rotation.x = k > 0.5 ? -1.45 : 0;
      }
    } else if (animState === 'hitLight') {
      const bell = Math.sin(animProgress * Math.PI);
      head.rotation.z = Math.sin(t * 24) * 0.3 * bell;
      head.rotation.y = -0.45 * bell;
      setCheekRipple(Math.sin(t * 32) * bell);
    } else if (animState === 'hitMedium') {
      const bell = Math.sin(animProgress * Math.PI);
      pelvis.position.z = -0.55 * bell;
      pelvis.rotation.y = animProgress * Math.PI * 2;
      torso.rotation.x = -0.25 * bell;
      setCheekRipple(Math.sin(t * 34) * bell);
    } else if (animState === 'hitHeavy') {
      if (animProgress < 0.45) {
        const k = animProgress / 0.45;
        pelvis.position.set(0, 0.72 + Math.sin(k * Math.PI) * 1.5, -k * 1.2);
        pelvis.rotation.y = k * Math.PI * 4;
        pelvis.rotation.x = -k * (Math.PI / 2);
      } else if (animProgress < 0.78) {
        const k = (animProgress - 0.45) / 0.33;
        const bounce = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * 0.55;
        pelvis.position.set(0, 0.32 + bounce, -1.2);
        pelvis.rotation.x = -Math.PI / 2;
      } else {
        const k = (animProgress - 0.78) / 0.22;
        pelvis.position.set(0, 0.32 + k * 0.4, -(1 - k) * 1.2);
        pelvis.rotation.x = -(1 - k) * (Math.PI / 2);
        head.rotation.z = Math.sin(t * 16) * 0.25;
      }
      setCheekRipple(Math.sin(t * 36) * (1 - animProgress));
    } else if (animState === 'hitToing') {
      if (animProgress < 0.55) {
        const k = animProgress / 0.55;
        const spring = Math.sin(k * Math.PI * 3);
        pelvis.position.y = 0.72 + Math.abs(spring) * 0.85 * (1 - k * 0.4);
        pelvis.scale.set(
          1 - spring * 0.28,
          1 + spring * 0.35,
          1 - spring * 0.28,
        );
        head.rotation.z = spring * 0.45;
      } else {
        const k = (animProgress - 0.55) / 0.45;
        pelvis.position.set(0, 0.32 + Math.abs(Math.sin(k * Math.PI)) * 0.3 * (1 - k), 0.6 * k);
        pelvis.rotation.x = Math.PI / 2;
      }
    } else if (animState === 'hitPancake') {
      const flat = Math.sin(animProgress * Math.PI);
      pelvis.scale.set(1 + flat * 0.55, Math.max(0.16, 1 - flat * 0.84), 1 + flat * 0.55);
      pelvis.position.y = 0.72 * Math.max(0.2, 1 - flat * 0.8);
    } else if (animState === 'koFall') {
      if (animProgress < 0.6) {
        const k = animProgress / 0.6;
        pelvis.position.set(0, 0.72 + Math.sin(k * Math.PI) * 1.4 - k * 0.4, -k * 1.1);
        pelvis.rotation.x = -k * (Math.PI / 2);
      } else {
        const k = (animProgress - 0.6) / 0.4;
        const bounce = Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * 0.42;
        pelvis.position.set(0, 0.32 + bounce, -1.1);
        pelvis.rotation.x = -Math.PI / 2;
      }
    } else if (animState === 'koDown') {
      pelvis.position.set(0, 0.32, -1.1);
      pelvis.rotation.x = -Math.PI / 2;
    } else if (animState === 'victory') {
      const jump = Math.abs(Math.sin(t * 4.8)) * 0.2;
      pelvis.position.y = 0.72 + jump;
      leftArm.rotation.z = 2.3 + Math.sin(t * 7) * 0.2;
      rightArm.rotation.z = -2.3 - Math.sin(t * 7) * 0.2;
    }

    if (
      animState !== 'hitLight' &&
      animState !== 'hitMedium' &&
      animState !== 'hitHeavy' &&
      cheekRipple !== 0
    ) {
      setCheekRipple(0);
    }
  });

  return (
    <group position={position} rotation={rotation}>
      <group ref={pelvisRef} position={[0, 0.72, 0]}>
        <mesh scale={[1, 0.7, 0.8]} castShadow frustumCulled={false}>
          <sphereGeometry args={[0.34, 16, 12]} />
          <meshStandardMaterial color="#1f2937" roughness={0.55} />
        </mesh>

        <mesh position={[0, 0.08, 0]} scale={[1, 1, 0.78]}>
          <cylinderGeometry args={[0.35, 0.35, 0.12, 20]} />
          <meshStandardMaterial color="#facc15" roughness={0.3} metalness={0.35} />
        </mesh>

        <group ref={torsoRef} position={[0, 0.1, 0]}>
          <mesh geometry={torsoGeo} scale={[1, 1, 0.75]} castShadow receiveShadow frustumCulled={false}>
            <meshStandardMaterial map={torsoTex} roughness={0.45} />
          </mesh>

          <group ref={headRef} position={[0, 1.18, 0]}>
            <mesh castShadow receiveShadow frustumCulled={false}>
              <sphereGeometry args={[0.18, 20, 16]} />
              <meshStandardMaterial color="#e7a97e" roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.09, -0.02]} scale={[1.05, 0.65, 1.05]}>
              <sphereGeometry args={[0.175, 14, 10]} />
              <meshStandardMaterial color="#fde047" roughness={0.45} />
            </mesh>
            <CartoonFace
              mood={mood}
              headRadius={0.18}
              grittedTeeth
              cheekRipple={cheekRipple}
            />
          </group>

          <group ref={leftArmRef} position={[-0.64, 0.82, 0]}>
            <mesh castShadow frustumCulled={false}>
              <sphereGeometry args={[0.2, 14, 12]} />
              <meshStandardMaterial color="#ef4444" roughness={0.45} />
            </mesh>
            <mesh position={[0, -0.34, 0]} castShadow frustumCulled={false}>
              <capsuleGeometry args={[0.16, 0.48, 8, 12]} />
              <meshStandardMaterial color="#ef4444" roughness={0.45} />
            </mesh>
            <mesh position={[0, -0.72, 0]} castShadow frustumCulled={false} renderOrder={2}>
              <sphereGeometry args={[0.21, 16, 12]} />
              <meshStandardMaterial color="#e7a97e" roughness={0.48} />
            </mesh>
          </group>

          <group ref={rightArmRef} position={[0.64, 0.82, 0]}>
            <mesh castShadow frustumCulled={false}>
              <sphereGeometry args={[0.2, 14, 12]} />
              <meshStandardMaterial color="#ef4444" roughness={0.45} />
            </mesh>
            <mesh position={[0, -0.34, 0]} castShadow frustumCulled={false}>
              <capsuleGeometry args={[0.16, 0.48, 8, 12]} />
              <meshStandardMaterial color="#ef4444" roughness={0.45} />
            </mesh>
            {/* Wrist bone + Giant Fist child */}
            <group ref={rightWristRef} position={[0, -0.72, 0]} renderOrder={2}>
              <mesh castShadow frustumCulled={false}>
                <sphereGeometry args={[0.21, 16, 12]} />
                <meshStandardMaterial color="#e7a97e" roughness={0.48} />
              </mesh>
            </group>
          </group>
        </group>

        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.22, 0, 0]}>
            <mesh position={[0, -0.3, 0]} castShadow>
              <capsuleGeometry args={[0.14, 0.42, 6, 12]} />
              <meshStandardMaterial color="#1f2937" roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.63, 0.06]} scale={[1.05, 0.65, 1.45]} castShadow>
              <sphereGeometry args={[0.15, 12, 10]} />
              <meshStandardMaterial color="#10b981" roughness={0.32} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
