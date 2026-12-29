import type { FighterAnimState } from '../animations/CharacterAnimationController';
import type { FacialExpression } from './CharacterExpressions';
import { PROFESSOR_PALETTE } from './CharacterMaterials';
import { FighterBase, type FighterProportions } from './FighterBase';

interface ProfessorCharacterProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  expression?: FacialExpression;
  animState?: FighterAnimState;
  animProgress?: number;
  showDizzyStars?: boolean;
  glassesFlying?: boolean;
}

const PROFESSOR_PROPORTIONS: FighterProportions = {
  headRadius: 0.38,
  neckLength: 0.08,
  torsoHeight: 0.66,
  chestRadius: 0.3,
  waistRadius: 0.35,
  bellyRadius: 0.42,
  torsoDepthScale: 0.94,
  shoulderOffsetX: 0.36,
  upperArmLen: 0.32,
  upperArmR: 0.09,
  forearmLen: 0.3,
  forearmR: 0.08,
  handScale: 1.22,
  hipOffsetX: 0.19,
  upperLegLen: 0.28,
  upperLegR: 0.115,
  lowerLegLen: 0.28,
  lowerLegR: 0.095,
  ankleY: 0.13,
  footLength: 0.23,
  sleeveless: false,
  jerseyNumber: '42',
};

/**
 * Character Two: PROFESSOR PANIC
 * Sculpted short, chubby cartoon fighter with oversized round head, messy hair tufts,
 * flying round glasses, yellow sports shirt, and purple shorts/shoes.
 */
export function ProfessorCharacter({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  expression = 'nervous',
  animState = 'idle',
  animProgress = 0,
  showDizzyStars = false,
  glassesFlying = false,
}: ProfessorCharacterProps) {
  const hairSlot = (
    <group position={[0, 0.27, -0.02]}>
      <mesh position={[0, -0.04, -0.08]} scale={[1.05, 0.85, 1.05]} castShadow>
        <sphereGeometry args={[0.34, 16, 12]} />
        <meshStandardMaterial color={PROFESSOR_PALETTE.hair} roughness={0.68} />
      </mesh>
      {[
        { pos: [-0.23, 0.09, 0.02] as const, rot: [0, 0, 0.55] as const, r: 0.13 },
        { pos: [0.23, 0.11, 0.02] as const, rot: [0, 0, -0.6] as const, r: 0.125 },
        { pos: [0.02, 0.19, 0.05] as const, rot: [0.2, 0, 0.15] as const, r: 0.15 },
        { pos: [-0.11, 0.16, -0.06] as const, rot: [-0.2, 0, 0.35] as const, r: 0.14 },
        { pos: [0.12, 0.15, -0.08] as const, rot: [-0.25, 0, -0.3] as const, r: 0.135 },
      ].map((tuft, idx) => (
        <mesh
          key={idx}
          position={tuft.pos}
          rotation={tuft.rot}
          scale={[1.1, 1.42, 0.9]}
          castShadow
        >
          <sphereGeometry args={[tuft.r, 12, 10]} />
          <meshStandardMaterial color={PROFESSOR_PALETTE.hair} roughness={0.68} />
        </mesh>
      ))}
    </group>
  );

  const faceAccessorySlot = (
    <group position={[0, 0.03, 0.37]}>
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * 0.135, 0, 0]}
          rotation={[0, side * -0.14, 0]}
        >
          <mesh>
            <torusGeometry args={[0.108, 0.019, 10, 24]} />
            <meshStandardMaterial color="#1e293b" roughness={0.25} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0, -0.004]}>
            <circleGeometry args={[0.098, 20]} />
            <meshStandardMaterial
              color="#e0f2fe"
              transparent
              opacity={0.28}
              roughness={0.1}
            />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.01, 0.01]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.085, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.5} />
      </mesh>
    </group>
  );

  const torsoAccessorySlot = (
    <group>
      <mesh position={[0, 0.64, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.175, 0.036, 8, 20]} />
        <meshStandardMaterial color={PROFESSOR_PALETTE.shirtAccent} roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.04, 0]} scale={[1, 1, PROFESSOR_PROPORTIONS.torsoDepthScale]}>
        <cylinderGeometry args={[0.36, 0.36, 0.07, 18]} />
        <meshStandardMaterial color={PROFESSOR_PALETTE.shirtAccent} roughness={0.48} />
      </mesh>
    </group>
  );

  return (
    <FighterBase
      position={position}
      rotation={rotation}
      proportions={PROFESSOR_PROPORTIONS}
      palette={PROFESSOR_PALETTE}
      personality="professor"
      expression={expression}
      animState={animState}
      animProgress={animProgress}
      showDizzyStars={showDizzyStars}
      glassesFlying={glassesFlying}
      hairSlot={hairSlot}
      faceAccessorySlot={faceAccessorySlot}
      torsoAccessorySlot={torsoAccessorySlot}
    />
  );
}
