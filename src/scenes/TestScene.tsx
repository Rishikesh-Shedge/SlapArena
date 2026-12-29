import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import { RotatingObject } from '../components/RotatingObject';
import { TestPlatform } from '../components/TestPlatform';

/**
 * Minimal technical test scene verifying R3F, Drei, Rapier, lighting, and camera controls.
 */
export function TestScene() {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [5, 4, 6], fov: 50, near: 0.1, far: 100 }}
    >
      <color attach="background" args={['#0f172a']} />

      {/* Basic lighting */}
      <ambientLight intensity={0.45} />
      <hemisphereLight args={['#e2e8f0', '#1e293b', 0.4]} />
      <directionalLight
        position={[6, 10, 6]}
        intensity={1.5}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      <Suspense fallback={null}>
        <Physics gravity={[0, -9.81, 0]}>
          <TestPlatform />
          <RotatingObject />
        </Physics>
      </Suspense>

      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.05}
        minDistance={3}
        maxDistance={16}
        maxPolarAngle={Math.PI / 2 - 0.05}
      />
    </Canvas>
  );
}
