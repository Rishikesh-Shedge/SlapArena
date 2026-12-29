import {
  Bloom,
  EffectComposer,
  SMAA,
  Vignette,
} from '@react-three/postprocessing';

/**
 * Lightweight 60fps post-processing chain:
 * - Selective Bloom for VFX highlights
 * - Subtle film Vignette + SMAA
 */
export function PostEffects() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={0.25}
        luminanceThreshold={0.85}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.25} darkness={0.6} />
      <SMAA />
    </EffectComposer>
  );
}
