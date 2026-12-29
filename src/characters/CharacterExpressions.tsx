import type { FighterPalette } from './CharacterMaterials';

export type FacialExpression =
  | 'idle'
  | 'confident'
  | 'nervous'
  | 'angry'
  | 'shocked'
  | 'dizzy'
  | 'pain'
  | 'tongueOut'
  | 'victory';

interface CharacterExpressionsProps {
  expression: FacialExpression;
  palette: FighterPalette;
  headRadius: number;
  cheekWobble?: number;
}

interface ExpressionConfig {
  eyeScaleX: number;
  eyeScaleY: number;
  pupilScale: number;
  browTilt: number;
  browY: number;
  mouthType: 'smile' | 'grin' | 'wavy' | 'frown' | 'openO' | 'grimace' | 'tongue';
  showDizzySpirals?: boolean;
}

const EXPRESSION_MAP: Record<FacialExpression, ExpressionConfig> = {
  idle: {
    eyeScaleX: 1.0,
    eyeScaleY: 1.0,
    pupilScale: 1.0,
    browTilt: 0.05,
    browY: 0.21,
    mouthType: 'smile',
  },
  confident: {
    eyeScaleX: 1.05,
    eyeScaleY: 0.9,
    pupilScale: 1.0,
    browTilt: 0.2,
    browY: 0.23,
    mouthType: 'grin',
  },
  nervous: {
    eyeScaleX: 1.15,
    eyeScaleY: 1.25,
    pupilScale: 0.65,
    browTilt: -0.32,
    browY: 0.25,
    mouthType: 'wavy',
  },
  angry: {
    eyeScaleX: 1.0,
    eyeScaleY: 0.72,
    pupilScale: 0.9,
    browTilt: 0.44,
    browY: 0.18,
    mouthType: 'frown',
  },
  shocked: {
    eyeScaleX: 1.45,
    eyeScaleY: 1.55,
    pupilScale: 0.52,
    browTilt: -0.15,
    browY: 0.31,
    mouthType: 'openO',
  },
  dizzy: {
    eyeScaleX: 1.2,
    eyeScaleY: 1.2,
    pupilScale: 0.45,
    browTilt: -0.22,
    browY: 0.23,
    mouthType: 'wavy',
    showDizzySpirals: true,
  },
  pain: {
    eyeScaleX: 1.1,
    eyeScaleY: 0.2,
    pupilScale: 0.8,
    browTilt: 0.38,
    browY: 0.19,
    mouthType: 'grimace',
  },
  tongueOut: {
    eyeScaleX: 1.15,
    eyeScaleY: 0.85,
    pupilScale: 1.05,
    browTilt: -0.18,
    browY: 0.24,
    mouthType: 'tongue',
  },
  victory: {
    eyeScaleX: 1.12,
    eyeScaleY: 1.12,
    pupilScale: 1.05,
    browTilt: -0.14,
    browY: 0.26,
    mouthType: 'grin',
  },
};

/**
 * 3D articulated cartoon eyes, eyebrows, rosy cheeks (with wobble support),
 * teeth/tongue mouth anatomy, and dizzy eye effects.
 */
export function CharacterExpressions({
  expression,
  palette,
  headRadius,
  cheekWobble = 0,
}: CharacterExpressionsProps) {
  const cfg = EXPRESSION_MAP[expression];
  const zFace = headRadius * 0.9;
  const eyeX = headRadius * 0.34;
  const eyeY = headRadius * 0.1;
  const eyeR = headRadius * 0.22;

  return (
    <group>
      {/* Left & Right Articulated Cartoon Eyes */}
      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * eyeX, eyeY, zFace]}
          scale={[cfg.eyeScaleX, cfg.eyeScaleY, 0.72]}
        >
          {/* Sclera */}
          <mesh castShadow>
            <sphereGeometry args={[eyeR, 18, 14]} />
            <meshStandardMaterial color="#ffffff" roughness={0.18} />
          </mesh>
          {/* Iris */}
          <mesh
            position={[0, 0, eyeR * 0.66]}
            scale={[cfg.pupilScale, cfg.pupilScale, 0.6]}
          >
            <sphereGeometry args={[eyeR * 0.56, 14, 10]} />
            <meshStandardMaterial color={palette.eyeIris} roughness={0.22} />
          </mesh>
          {/* Pupil (offset slightly for dizzy cross-eyed look) */}
          <mesh
            position={[
              cfg.showDizzySpirals ? -side * eyeR * 0.22 : 0,
              cfg.showDizzySpirals ? side * eyeR * 0.15 : 0,
              eyeR * 0.88,
            ]}
            scale={[cfg.pupilScale, cfg.pupilScale, 0.5]}
          >
            <sphereGeometry args={[eyeR * 0.33, 10, 8]} />
            <meshStandardMaterial color="#0f172a" roughness={0.15} />
          </mesh>
          {/* Specular catchlight */}
          <mesh position={[eyeR * 0.22, eyeR * 0.22, eyeR * 0.96]}>
            <sphereGeometry args={[eyeR * 0.15, 8, 6]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}

      {/* Sculpted Eyebrows */}
      {[-1, 1].map((side) => (
        <mesh
          key={`brow-${side}`}
          position={[side * eyeX, headRadius * cfg.browY + eyeY, zFace * 1.04]}
          rotation={[0, side * -0.18, side * -cfg.browTilt]}
          castShadow
        >
          <capsuleGeometry args={[headRadius * 0.058, headRadius * 0.22, 6, 10]} />
          <meshStandardMaterial color={palette.brows} roughness={0.55} />
        </mesh>
      ))}

      {/* Expressive Cartoon Cheeks (with impact wobble deformation) */}
      {[-1, 1].map((side) => (
        <mesh
          key={`cheek-${side}`}
          position={[
            side * headRadius * 0.52,
            -headRadius * 0.14 + cheekWobble * 0.02,
            zFace * 0.82,
          ]}
          scale={[
            1 + Math.abs(cheekWobble) * 0.28,
            0.82 - Math.abs(cheekWobble) * 0.12,
            0.65,
          ]}
        >
          <sphereGeometry args={[headRadius * 0.17, 12, 10]} />
          <meshStandardMaterial color={palette.cheek} roughness={0.65} />
        </mesh>
      ))}

      {/* Mouth & Tongue Anatomy */}
      <group position={[0, -headRadius * 0.34, zFace * 0.96]}>
        {cfg.mouthType === 'grin' && (
          <group>
            <mesh rotation={[0.15, 0, Math.PI]}>
              <torusGeometry args={[headRadius * 0.23, headRadius * 0.052, 8, 18, Math.PI]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.4} />
            </mesh>
            <mesh position={[0, headRadius * 0.02, headRadius * 0.02]}>
              <boxGeometry args={[headRadius * 0.35, headRadius * 0.11, headRadius * 0.06]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} />
            </mesh>
          </group>
        )}

        {cfg.mouthType === 'smile' && (
          <mesh rotation={[0.1, 0, Math.PI]}>
            <torusGeometry args={[headRadius * 0.18, headRadius * 0.04, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.5} />
          </mesh>
        )}

        {cfg.mouthType === 'wavy' && (
          <group>
            <mesh position={[-headRadius * 0.08, 0, 0]} rotation={[0, 0, 0.22]}>
              <capsuleGeometry args={[headRadius * 0.032, headRadius * 0.12, 4, 8]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.5} />
            </mesh>
            <mesh position={[headRadius * 0.08, 0, 0]} rotation={[0, 0, -0.22]}>
              <capsuleGeometry args={[headRadius * 0.032, headRadius * 0.12, 4, 8]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.5} />
            </mesh>
          </group>
        )}

        {cfg.mouthType === 'frown' && (
          <mesh position={[0, -headRadius * 0.05, 0]}>
            <torusGeometry args={[headRadius * 0.18, headRadius * 0.045, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.5} />
          </mesh>
        )}

        {cfg.mouthType === 'openO' && (
          <mesh scale={[0.88, 1.25, 0.6]}>
            <torusGeometry args={[headRadius * 0.12, headRadius * 0.048, 10, 18]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.4} />
          </mesh>
        )}

        {cfg.mouthType === 'grimace' && (
          <mesh>
            <boxGeometry args={[headRadius * 0.36, headRadius * 0.1, headRadius * 0.06]} />
            <meshStandardMaterial color="#ffffff" roughness={0.3} />
          </mesh>
        )}

        {cfg.mouthType === 'tongue' && (
          <group>
            <mesh scale={[1.1, 0.85, 0.6]}>
              <torusGeometry args={[headRadius * 0.14, headRadius * 0.045, 8, 16]} />
              <meshStandardMaterial color="#7f1d1d" roughness={0.4} />
            </mesh>
            {/* Funny sticking-out cartoon tongue */}
            <mesh
              position={[0, -headRadius * 0.12, headRadius * 0.08]}
              rotation={[0.55, 0, 0]}
              scale={[0.85, 1.25, 0.45]}
            >
              <sphereGeometry args={[headRadius * 0.12, 12, 10]} />
              <meshStandardMaterial color="#fb7185" roughness={0.35} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}
