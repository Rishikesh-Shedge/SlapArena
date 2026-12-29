import { Suspense } from 'react';
import { ContactShadows, Environment } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';
import { HDRI_ASSETS } from '../characters/rig/assetManifest';
import { Audience } from '../components/stadium/Audience';
import { FightingPlatform, PLATFORM_TOP } from '../components/stadium/FightingPlatform';
import { PostEffects } from '../components/stadium/PostEffects';
import { StadiumEnvironment } from '../components/stadium/StadiumEnvironment';
import { StadiumLighting } from '../components/stadium/StadiumLighting';
import { StadiumScreens } from '../components/stadium/StadiumScreens';
import { Confetti } from '../components/vfx/Confetti';
import { useMatchStore } from '../store/useMatchStore';
import { ArenaFightersController } from './ArenaFightersController';

interface StadiumSceneProps {
  shatterAmount?: number;
  onScreenFlash?: (active: boolean) => void;
  onPlatformShatter?: (amount: number) => void;
  onTimeFreeze?: (frozen: boolean) => void;
}

/**
 * Main 3D stadium scene configured for photorealistic rendering:
 * ACESFilmicToneMapping, sRGB output, PCFSoftShadowMap, local studio HDRI,
 * 3-point lighting, contact shadows, and lightweight post-processing.
 */
export function StadiumScene({
  shatterAmount = 0,
  onScreenFlash,
  onPlatformShatter,
  onTimeFreeze,
}: StadiumSceneProps) {
  const isInMatch = useMatchStore((s) => s.isInMatch);
  const matchPhase = useMatchStore((s) => s.phase);
  const showConfetti =
    isInMatch && (matchPhase === 'knockout' || matchPhase === 'gameover');

  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        filter: 'none',
      }}
      camera={{ position: [0, 4.8, 12.2], fov: 48, near: 0.1, far: 160 }}
    >
      <color attach="background" args={['#090e1a']} />
      <fog attach="fog" args={['#090e1a', 32, 80]} />

      <StadiumLighting />

      <Suspense fallback={null}>
        <Environment
          files={HDRI_ASSETS.studioSmall}
          environmentIntensity={0.65}
        />
        <Physics gravity={[0, -9.81, 0]}>
          <StadiumEnvironment />
          <FightingPlatform shatterAmount={shatterAmount} />
        </Physics>
        <ContactShadows
          position={[0, PLATFORM_TOP + 0.008, 0]}
          opacity={0.6}
          scale={9}
          blur={2.7}
          far={4}
          frames={1}
          resolution={512}
          color="#090e1a"
        />
        <ArenaFightersController
          onScreenFlash={onScreenFlash}
          onPlatformShatter={onPlatformShatter}
          onTimeFreeze={onTimeFreeze}
        />
        <Audience />
        <StadiumScreens />
        <Confetti active={showConfetti} />
        <PostEffects />
      </Suspense>
    </Canvas>
  );
}
