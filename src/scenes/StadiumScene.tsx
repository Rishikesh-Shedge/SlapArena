import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Audience } from '../components/stadium/Audience';
import { FightingPlatform } from '../components/stadium/FightingPlatform';
import { StadiumEnvironment } from '../components/stadium/StadiumEnvironment';
import { StadiumLighting } from '../components/stadium/StadiumLighting';
import { StadiumScreens } from '../components/stadium/StadiumScreens';
import { Confetti } from '../components/vfx/Confetti';
import { useGameStore } from '../store/useGameStore';
import { useMatchStore } from '../store/useMatchStore';
import { ArenaFightersController } from './ArenaFightersController';

interface StadiumSceneProps {
  shatterAmount?: number;
  onScreenFlash?: (active: boolean) => void;
  onPlatformShatter?: (amount: number) => void;
  onTimeFreeze?: (frozen: boolean) => void;
}

const DPR_BY_QUALITY: Record<'low' | 'medium' | 'high', [number, number]> = {
  low: [0.85, 1],
  medium: [1, 1.25],
  high: [1, 1.75],
};

/**
 * Main 3D stadium scene combining the chamfered white hex platform, 4-sided seated audience,
 * architecture, 3 hanging screens, lighting, camera, VFX, and fighters.
 */
export function StadiumScene({
  shatterAmount = 0,
  onScreenFlash,
  onPlatformShatter,
  onTimeFreeze,
}: StadiumSceneProps) {
  const graphicsQuality = useGameStore((s) => s.settings.graphicsQuality);
  const isInMatch = useMatchStore((s) => s.isInMatch);
  const matchPhase = useMatchStore((s) => s.phase);
  const showConfetti =
    isInMatch && (matchPhase === 'knockout' || matchPhase === 'gameover');

  return (
    <Canvas
      shadows={graphicsQuality !== 'low'}
      dpr={DPR_BY_QUALITY[graphicsQuality]}
      gl={{
        antialias: graphicsQuality !== 'low',
        powerPreference: 'high-performance',
      }}
      camera={{ position: [0, 4.8, 12.2], fov: 48, near: 0.1, far: 160 }}
    >
      <color attach="background" args={['#090e1a']} />
      <fog attach="fog" args={['#090e1a', 32, 80]} />

      <StadiumLighting />

      <Suspense fallback={null}>
        <Physics gravity={[0, -9.81, 0]}>
          <StadiumEnvironment />
          <FightingPlatform shatterAmount={shatterAmount} />
        </Physics>
        <ArenaFightersController
          onScreenFlash={onScreenFlash}
          onPlatformShatter={onPlatformShatter}
          onTimeFreeze={onTimeFreeze}
        />
        <Audience />
        <StadiumScreens />
        <Confetti active={showConfetti} />
      </Suspense>
    </Canvas>
  );
}
