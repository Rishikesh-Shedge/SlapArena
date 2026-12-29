import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { LatheGeometry, Vector2 } from 'three';
import type { Group } from 'three';
import {
  applyFighterAnimation,
  type FighterAnimState,
  type FighterPersonality,
  type FighterRigRefs,
} from '../animations/CharacterAnimationController';
import {
  CharacterExpressions,
  type FacialExpression,
} from './CharacterExpressions';
import { createJerseyTexture, type FighterPalette } from './CharacterMaterials';

export interface FighterProportions {
  headRadius: number;
  neckLength: number;
  torsoHeight: number;
  chestRadius: number;
  waistRadius: number;
  bellyRadius: number;
  torsoDepthScale: number;
  shoulderOffsetX: number;
  upperArmLen: number;
  upperArmR: number;
  forearmLen: number;
  forearmR: number;
  handScale: number;
  hipOffsetX: number;
  upperLegLen: number;
  upperLegR: number;
  lowerLegLen: number;
  lowerLegR: number;
  ankleY: number;
  footLength: number;
  sleeveless: boolean;
  jerseyNumber?: string;
}

export interface FighterBaseProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  proportions: FighterProportions;
  palette: FighterPalette;
  personality: FighterPersonality;
  expression?: FacialExpression;
  animState?: FighterAnimState;
  animProgress?: number;
  showDizzyStars?: boolean;
  glassesFlying?: boolean;
  hairSlot?: ReactNode;
  faceAccessorySlot?: ReactNode;
  torsoAccessorySlot?: ReactNode;
}

/**
 * Sculpted articulated 3D cartoon fighter rig with LatheGeometry torso & limbs,
 * fabric jersey textures, articulated wrists/fingers/ankles, and flying accessory support.
 */
export function FighterBase({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  proportions: p,
  palette,
  personality,
  expression = 'idle',
  animState = 'idle',
  animProgress = 0,
  showDizzyStars = false,
  glassesFlying = false,
  hairSlot,
  faceAccessorySlot,
  torsoAccessorySlot,
}: FighterBaseProps) {
  const rootRef = useRef<Group>(null);
  const pelvisRef = useRef<Group>(null);
  const torsoRef = useRef<Group>(null);
  const neckRef = useRef<Group>(null);
  const headRef = useRef<Group>(null);
  const leftShoulderRef = useRef<Group>(null);
  const leftElbowRef = useRef<Group>(null);
  const leftWristRef = useRef<Group>(null);
  const rightShoulderRef = useRef<Group>(null);
  const rightElbowRef = useRef<Group>(null);
  const rightWristRef = useRef<Group>(null);
  const leftHipRef = useRef<Group>(null);
  const leftKneeRef = useRef<Group>(null);
  const leftFootRef = useRef<Group>(null);
  const rightHipRef = useRef<Group>(null);
  const rightKneeRef = useRef<Group>(null);
  const rightFootRef = useRef<Group>(null);
  const glassesRef = useRef<Group>(null);
  const starsRef = useRef<Group>(null);

  const [cheekWobble, setCheekWobble] = useState(0);
  const basePelvisY = p.ankleY + p.lowerLegLen + p.upperLegLen;

  // Sculpted LatheGeometry for torso, upper arm, forearm, and calf
  const { torsoGeo, upperArmGeo, forearmGeo, calfGeo, jerseyTex } = useMemo(() => {
    const h = p.torsoHeight;
    const torsoPts = [
      new Vector2(0.01, 0),
      new Vector2(p.waistRadius * 0.96, h * 0.04),
      new Vector2(p.bellyRadius, h * 0.34),
      new Vector2((p.bellyRadius + p.chestRadius) * 0.52, h * 0.62),
      new Vector2(p.chestRadius, h * 0.84),
      new Vector2(p.chestRadius * 0.72, h * 0.97),
      new Vector2(p.headRadius * 0.42, h),
    ];
    const tGeo = new LatheGeometry(torsoPts, 24);

    // Sculpted bicep/deltoid taper
    const uaPts = [
      new Vector2(0.01, 0),
      new Vector2(p.upperArmR * 1.15, -p.upperArmLen * 0.12),
      new Vector2(p.upperArmR * 1.22, -p.upperArmLen * 0.42),
      new Vector2(p.upperArmR * 0.92, -p.upperArmLen * 0.88),
      new Vector2(p.forearmR * 0.95, -p.upperArmLen),
    ];
    const uaGeo = new LatheGeometry(uaPts, 16);

    // Sculpted forearm taper (thick near elbow, slim at wrist)
    const faPts = [
      new Vector2(p.forearmR * 1.05, 0),
      new Vector2(p.forearmR * 1.14, -p.forearmLen * 0.28),
      new Vector2(p.forearmR * 0.78, -p.forearmLen * 0.82),
      new Vector2(p.forearmR * 0.68, -p.forearmLen),
    ];
    const faGeo = new LatheGeometry(faPts, 16);

    // Sculpted calf muscle
    const cPts = [
      new Vector2(p.lowerLegR * 1.02, 0),
      new Vector2(p.lowerLegR * 1.22, -p.lowerLegLen * 0.32),
      new Vector2(p.lowerLegR * 0.82, -p.lowerLegLen * 0.78),
      new Vector2(p.lowerLegR * 0.72, -p.lowerLegLen),
    ];
    const cGeo = new LatheGeometry(cPts, 14);

    const tex = createJerseyTexture(palette.shirt, palette.shirtAccent, p.jerseyNumber);

    return {
      torsoGeo: tGeo,
      upperArmGeo: uaGeo,
      forearmGeo: faGeo,
      calfGeo: cGeo,
      jerseyTex: tex,
    };
  }, [p, palette.shirt, palette.shirtAccent]);

  useEffect(() => {
    return () => {
      torsoGeo.dispose();
      upperArmGeo.dispose();
      forearmGeo.dispose();
      calfGeo.dispose();
      jerseyTex.dispose();
    };
  }, [torsoGeo, upperArmGeo, forearmGeo, calfGeo, jerseyTex]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const refs: FighterRigRefs = {
      root: rootRef.current,
      pelvis: pelvisRef.current,
      torso: torsoRef.current,
      neck: neckRef.current,
      head: headRef.current,
      leftShoulder: leftShoulderRef.current,
      leftElbow: leftElbowRef.current,
      leftHand: leftWristRef.current,
      rightShoulder: rightShoulderRef.current,
      rightElbow: rightElbowRef.current,
      rightHand: rightWristRef.current,
      leftHip: leftHipRef.current,
      leftKnee: leftKneeRef.current,
      leftFoot: leftFootRef.current,
      rightHip: rightHipRef.current,
      rightKnee: rightKneeRef.current,
      rightFoot: rightFootRef.current,
    };

    applyFighterAnimation(
      refs,
      animState,
      t,
      personality,
      basePelvisY,
      animProgress,
    );

    // Cheek wobble during hit/headWobble
    if (animState === 'hit' || animState === 'headWobble') {
      setCheekWobble(Math.sin(t * 36));
    } else if (cheekWobble !== 0) {
      setCheekWobble(0);
    }

    // Flying glasses animation for Professor Panic
    if (glassesRef.current) {
      if (glassesFlying) {
        const flyT = Math.min(1, animProgress);
        glassesRef.current.position.set(
          -flyT * 0.9,
          0.03 + Math.sin(flyT * Math.PI) * 1.4,
          0.36 + flyT * 1.35,
        );
        glassesRef.current.rotation.set(flyT * 8, flyT * 5, flyT * 6);
      } else {
        glassesRef.current.position.set(0, 0, 0);
        glassesRef.current.rotation.set(0, 0, 0);
      }
    }

    // Orbiting dizzy stars
    if (starsRef.current && showDizzyStars) {
      starsRef.current.rotation.y = t * 4.2;
    }
  });

  const renderArm = (side: -1 | 1) => {
    const isLeft = side === -1;
    const shoulderRef = isLeft ? leftShoulderRef : rightShoulderRef;
    const elbowRef = isLeft ? leftElbowRef : rightElbowRef;
    const wristRef = isLeft ? leftWristRef : rightWristRef;

    return (
      <group
        key={`arm-${side}`}
        ref={shoulderRef}
        position={[side * p.shoulderOffsetX, p.torsoHeight * 0.84, 0]}
      >
        <mesh castShadow>
          <sphereGeometry args={[p.upperArmR * 1.18, 16, 12]} />
          <meshStandardMaterial
            color={p.sleeveless ? palette.skin : palette.shirt}
            roughness={0.5}
          />
        </mesh>

        {/* Sculpted Upper Arm */}
        <mesh geometry={upperArmGeo} castShadow>
          <meshStandardMaterial
            color={p.sleeveless ? palette.skin : palette.shirt}
            roughness={0.5}
          />
        </mesh>

        {!p.sleeveless && (
          <mesh position={[0, -p.upperArmLen * 0.72, 0]} castShadow>
            <cylinderGeometry
              args={[p.upperArmR * 1.08, p.upperArmR * 1.08, 0.06, 14]}
            />
            <meshStandardMaterial color={palette.shirtAccent} roughness={0.45} />
          </mesh>
        )}

        {/* Elbow Pivot */}
        <group ref={elbowRef} position={[0, -p.upperArmLen, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[p.forearmR * 1.06, 12, 10]} />
            <meshStandardMaterial color={palette.skin} roughness={0.5} />
          </mesh>

          {/* Sculpted Forearm */}
          <mesh geometry={forearmGeo} castShadow>
            <meshStandardMaterial color={palette.skin} roughness={0.5} />
          </mesh>

          {/* Wrist & Detailed Cartoon Hand */}
          <group
            ref={wristRef}
            position={[0, -p.forearmLen - 0.03 * p.handScale, 0]}
            scale={[p.handScale, p.handScale, p.handScale]}
          >
            {/* Wristband */}
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.065, 0.065, 0.05, 12]} />
              <meshStandardMaterial color={palette.shirtAccent} roughness={0.4} />
            </mesh>

            {/* Sculpted Palm */}
            <mesh scale={[1.05, 1.12, 0.58]} castShadow>
              <sphereGeometry args={[0.13, 16, 12]} />
              <meshStandardMaterial color={palette.skin} roughness={0.48} />
            </mesh>

            {/* Four articulated-look rounded fingers */}
            {[-0.078, -0.026, 0.026, 0.078].map((fx, idx) => (
              <group key={idx} position={[fx, -0.1, 0.01]}>
                <mesh position={[0, -0.04, 0]} castShadow>
                  <capsuleGeometry args={[0.025, 0.068, 6, 10]} />
                  <meshStandardMaterial color={palette.skin} roughness={0.48} />
                </mesh>
              </group>
            ))}

            {/* Thumb */}
            <mesh
              position={[-side * 0.115, -0.02, 0.055]}
              rotation={[0.3, 0, side * 0.65]}
              castShadow
            >
              <capsuleGeometry args={[0.028, 0.065, 6, 10]} />
              <meshStandardMaterial color={palette.skin} roughness={0.48} />
            </mesh>
          </group>
        </group>
      </group>
    );
  };

  const renderLeg = (side: -1 | 1) => {
    const isLeft = side === -1;
    const hipRef = isLeft ? leftHipRef : rightHipRef;
    const kneeRef = isLeft ? leftKneeRef : rightKneeRef;
    const footRef = isLeft ? leftFootRef : rightFootRef;

    return (
      <group
        key={`leg-${side}`}
        ref={hipRef}
        position={[side * p.hipOffsetX, 0, 0]}
      >
        {/* Shorts leg */}
        <mesh position={[0, -p.upperLegLen * 0.4, 0]} castShadow>
          <cylinderGeometry
            args={[p.upperLegR * 1.2, p.upperLegR * 1.06, p.upperLegLen * 0.72, 16]}
          />
          <meshStandardMaterial color={palette.shorts} roughness={0.55} />
        </mesh>

        {/* Shorts hem stripe */}
        <mesh position={[0, -p.upperLegLen * 0.74, 0]}>
          <cylinderGeometry
            args={[p.upperLegR * 1.08, p.upperLegR * 1.08, 0.035, 16]}
          />
          <meshStandardMaterial color={palette.shirtAccent} roughness={0.45} />
        </mesh>

        {/* Lower thigh */}
        <mesh position={[0, -p.upperLegLen * 0.76, 0]} castShadow>
          <capsuleGeometry args={[p.upperLegR * 0.88, p.upperLegLen * 0.34, 6, 12]} />
          <meshStandardMaterial color={palette.skin} roughness={0.5} />
        </mesh>

        {/* Knee Pivot */}
        <group ref={kneeRef} position={[0, -p.upperLegLen, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[p.lowerLegR * 1.04, 12, 10]} />
            <meshStandardMaterial color={palette.skin} roughness={0.5} />
          </mesh>

          {/* Sculpted Calf */}
          <mesh geometry={calfGeo} castShadow>
            <meshStandardMaterial color={palette.skin} roughness={0.5} />
          </mesh>

          {/* Ankle & Detailed Sports Sneaker */}
          <group ref={footRef} position={[0, -p.lowerLegLen, 0]}>
            {/* Sock cuff */}
            <mesh position={[0, -0.02, 0]}>
              <cylinderGeometry
                args={[p.lowerLegR * 0.88, p.lowerLegR * 0.92, 0.07, 12]}
              />
              <meshStandardMaterial color="#ffffff" roughness={0.6} />
            </mesh>

            {/* Sneaker body */}
            <mesh
              position={[0, -p.ankleY * 0.36, p.footLength * 0.16]}
              scale={[1, 0.76, 1.55]}
              castShadow
            >
              <sphereGeometry args={[p.lowerLegR * 1.3, 16, 12]} />
              <meshStandardMaterial color={palette.shoePrimary} roughness={0.32} />
            </mesh>

            {/* Rubber toe cap */}
            <mesh
              position={[0, -p.ankleY * 0.45, p.footLength * 0.46]}
              scale={[0.92, 0.6, 0.8]}
            >
              <sphereGeometry args={[p.lowerLegR * 1.15, 12, 10]} />
              <meshStandardMaterial color={palette.shoeSole} roughness={0.3} />
            </mesh>

            {/* Sculpted white sole resting flush at -p.ankleY */}
            <mesh
              position={[0, -p.ankleY + 0.03, p.footLength * 0.16]}
              scale={[1.06, 1, 1.56]}
              castShadow
              receiveShadow
            >
              <cylinderGeometry
                args={[p.lowerLegR * 1.28, p.lowerLegR * 1.34, 0.06, 16]}
              />
              <meshStandardMaterial color={palette.shoeSole} roughness={0.28} />
            </mesh>
          </group>
        </group>
      </group>
    );
  };

  return (
    <group ref={rootRef} position={position} rotation={rotation}>
      <group ref={pelvisRef} position={[0, basePelvisY, 0]}>
        {/* Shorts pelvis */}
        <mesh
          position={[0, 0.04, 0]}
          scale={[1, 0.72, p.torsoDepthScale]}
          castShadow
        >
          <sphereGeometry args={[p.waistRadius * 1.05, 18, 14]} />
          <meshStandardMaterial color={palette.shorts} roughness={0.55} />
        </mesh>

        {/* Sculpted Torso */}
        <group ref={torsoRef} position={[0, 0.08, 0]}>
          <mesh
            geometry={torsoGeo}
            scale={[1, 1, p.torsoDepthScale]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial map={jerseyTex} roughness={0.52} />
          </mesh>

          {torsoAccessorySlot}

          {/* Neck & Head */}
          <group ref={neckRef} position={[0, p.torsoHeight * 0.98, 0]}>
            <mesh position={[0, p.neckLength * 0.45, 0]} castShadow>
              <cylinderGeometry
                args={[p.headRadius * 0.34, p.headRadius * 0.42, p.neckLength, 14]}
              />
              <meshStandardMaterial color={palette.skin} roughness={0.5} />
            </mesh>

            <group
              ref={headRef}
              position={[0, p.neckLength + p.headRadius * 0.82, 0]}
            >
              {/* Main sculpted cartoon head */}
              <mesh scale={[1.02, 1.04, 0.96]} castShadow receiveShadow>
                <sphereGeometry args={[p.headRadius, 24, 20]} />
                <meshStandardMaterial color={palette.skin} roughness={0.5} />
              </mesh>

              {/* Sculpted Ears with inner ear detail */}
              {[-1, 1].map((side) => (
                <group
                  key={`ear-${side}`}
                  position={[side * p.headRadius * 0.97, 0, -0.02]}
                  scale={[0.55, 0.85, 0.65]}
                >
                  <mesh castShadow>
                    <sphereGeometry args={[p.headRadius * 0.22, 12, 10]} />
                    <meshStandardMaterial color={palette.skin} roughness={0.5} />
                  </mesh>
                  <mesh position={[side * 0.01, 0, 0.02]}>
                    <sphereGeometry args={[p.headRadius * 0.12, 8, 8]} />
                    <meshStandardMaterial color={palette.cheek} roughness={0.65} />
                  </mesh>
                </group>
              ))}

              {/* Sculpted Cartoon Nose */}
              <mesh
                position={[0, -p.headRadius * 0.07, p.headRadius * 0.98]}
                scale={[1.18, 0.92, 1.05]}
                castShadow
              >
                <sphereGeometry args={[p.headRadius * 0.165, 14, 12]} />
                <meshStandardMaterial color={palette.cheek} roughness={0.45} />
              </mesh>

              <CharacterExpressions
                expression={expression}
                palette={palette}
                headRadius={p.headRadius}
                cheekWobble={cheekWobble}
              />

              {hairSlot}

              <group ref={glassesRef}>{faceAccessorySlot}</group>

              {/* Orbiting Dizzy Stars */}
              {showDizzyStars && (
                <group ref={starsRef} position={[0, p.headRadius * 1.25, 0]}>
                  {[0, 1, 2, 3].map((idx) => {
                    const angle = (idx / 4) * Math.PI * 2;
                    return (
                      <mesh
                        key={idx}
                        position={[
                          Math.cos(angle) * p.headRadius * 0.95,
                          Math.sin(angle * 2) * 0.05,
                          Math.sin(angle) * p.headRadius * 0.95,
                        ]}
                      >
                        <octahedronGeometry args={[0.08, 0]} />
                        <meshBasicMaterial color="#facc15" />
                      </mesh>
                    );
                  })}
                </group>
              )}
            </group>
          </group>

          {renderArm(-1)}
          {renderArm(1)}
        </group>

        {renderLeg(-1)}
        {renderLeg(1)}
      </group>
    </group>
  );
}
