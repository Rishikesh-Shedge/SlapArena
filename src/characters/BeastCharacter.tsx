import type { FighterAnimState } from '../animations/CharacterAnimationController';
import type { FacialExpression } from './CharacterExpressions';
import { BEAST_PALETTE } from './CharacterMaterials';
import { FighterBase, type FighterProportions } from './FighterBase';

interface BeastCharacterProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  expression?: FacialExpression;
  animState?: FighterAnimState;
  animProgress?: number;
  showDizzyStars?: boolean;
}

const BEAST_PROPORTIONS: FighterProportions = {
  headRadius: 0.34,
  neckLength: 0.12,
  torsoHeight: 0.84,
  chestRadius: 0.5,
  waistRadius: 0.28,
  bellyRadius: 0.33,
  torsoDepthScale: 0.72,
  shoulderOffsetX: 0.58,
  upperArmLen: 0.42,
  upperArmR: 0.13,
  forearmLen: 0.38,
  forearmR: 0.11,
  handScale: 1.44,
  hipOffsetX: 0.2,
  upperLegLen: 0.38,
  upperLegR: 0.13,
  lowerLegLen: 0.36,
  lowerLegR: 0.105,
  ankleY: 0.14,
  footLength: 0.26,
  sleeveless: true,
  jerseyNumber: '01',
};

/**
 * Character One: THE BEAST
 * Sculpted muscular cartoon powerhouse with pompadour crest, handlebar moustache,
 * red sleeveless sports vest, gold championship belt, and oversized slapping hands.
 */
export function BeastCharacter({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  expression = 'confident',
  animState = 'idle',
  animProgress = 0,
  showDizzyStars = false,
}: BeastCharacterProps) {
  const hairSlot = (
    <group position={[0, 0.25, -0.02]}>
      {/* Sculpted pompadour crest */}
      <mesh
        position={[0, 0.11, 0.08]}
        rotation={[-0.28, 0, 0]}
        scale={[1.12, 0.78, 1.38]}
        castShadow
      >
        <sphereGeometry args={[0.24, 16, 12]} />
        <meshStandardMaterial color={BEAST_PALETTE.hair} roughness={0.62} />
      </mesh>
      <mesh position={[0, -0.04, -0.08]} scale={[1.05, 0.85, 1.05]} castShadow>
        <sphereGeometry args={[0.29, 16, 12]} />
        <meshStandardMaterial color={BEAST_PALETTE.hair} roughness={0.62} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.29, -0.18, 0.02]} castShadow>
          <boxGeometry args={[0.06, 0.16, 0.1]} />
          <meshStandardMaterial color={BEAST_PALETTE.hair} roughness={0.62} />
        </mesh>
      ))}
    </group>
  );

  const faceAccessorySlot = (
    <group position={[0, -0.065, 0.32]}>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.078, 0, 0.02]}
          rotation={[0, side * -0.22, side * -0.28]}
          castShadow
        >
          <capsuleGeometry args={[0.04, 0.105, 6, 10]} />
          <meshStandardMaterial color={BEAST_PALETTE.brows} roughness={0.58} />
        </mesh>
      ))}
      <mesh position={[0, 0.015, 0.03]} castShadow>
        <sphereGeometry args={[0.045, 10, 8]} />
        <meshStandardMaterial color={BEAST_PALETTE.brows} roughness={0.58} />
      </mesh>
    </group>
  );

  const torsoAccessorySlot = (
    <group>
      <mesh position={[0, 0.04, 0]} scale={[1, 1, BEAST_PROPORTIONS.torsoDepthScale]}>
        <cylinderGeometry args={[0.31, 0.31, 0.09, 18]} />
        <meshStandardMaterial
          color={BEAST_PALETTE.shirtAccent}
          roughness={0.28}
          metalness={0.45}
        />
      </mesh>
      <mesh position={[0, 0.8, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.032, 8, 20]} />
        <meshStandardMaterial color={BEAST_PALETTE.shirtAccent} roughness={0.35} />
      </mesh>
    </group>
  );

  return (
    <FighterBase
      position={position}
      rotation={rotation}
      proportions={BEAST_PROPORTIONS}
      palette={BEAST_PALETTE}
      personality="beast"
      expression={expression}
      animState={animState}
      animProgress={animProgress}
      showDizzyStars={showDizzyStars}
      hairSlot={hairSlot}
      faceAccessorySlot={faceAccessorySlot}
      torsoAccessorySlot={torsoAccessorySlot}
    />
  );
}
