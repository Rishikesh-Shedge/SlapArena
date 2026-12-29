import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, Object3D } from 'three';
import type { Group, SpotLight } from 'three';
import { useMatchStore } from '../../store/useMatchStore';

/**
 * Photorealistic 3-point stadium lighting rig:
 * - Warm 5000K key light (30 deg off camera axis, 2048px soft shadow)
 * - Cool rim light behind fighters for crowd separation
 * - Soft camera-left fill + low ambient/hemisphere base
 */
export function StadiumLighting() {
  const spotRef = useRef<SpotLight>(null);
  const leftBeamRef = useRef<Group>(null);
  const rightBeamRef = useRef<Group>(null);

  const platformTarget = useMemo(() => {
    const obj = new Object3D();
    obj.position.set(0, 1.0, 0);
    return obj;
  }, []);

  useEffect(() => {
    if (spotRef.current) {
      spotRef.current.target = platformTarget;
    }
  }, [platformTarget]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const phase = useMatchStore.getState().phase;
    const isClimax = phase === 'knockout' || phase === 'gameover';
    const sweepSpeed = isClimax ? 2.4 : 0.7;
    const sweepAmp = isClimax ? 0.2 : 0.08;

    if (leftBeamRef.current) {
      leftBeamRef.current.rotation.z = -0.34 + Math.sin(t * sweepSpeed) * sweepAmp;
    }
    if (rightBeamRef.current) {
      rightBeamRef.current.rotation.z = 0.34 - Math.sin(t * sweepSpeed) * sweepAmp;
    }
    if (spotRef.current) {
      spotRef.current.intensity = isClimax
        ? 180 + Math.sin(t * 10) * 50
        : 90;
    }
  });

  return (
    <group>
      <primitive object={platformTarget} />

      {/* Low base ambient + hemisphere so shadows stay rich, never pitch black */}
      <ambientLight intensity={0.22} color="#e2e8f0" />
      <hemisphereLight args={['#cbd5e1', '#1e1b4b', 0.35]} />

      {/* Warm 5000K key light, high and ~30 deg off camera axis */}
      <directionalLight
        position={[6.5, 13.5, 9.5]}
        intensity={3.0}
        color="#fff5e4"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={2}
        shadow-camera-far={28}
        shadow-camera-left={-5.5}
        shadow-camera-right={5.5}
        shadow-camera-top={5.5}
        shadow-camera-bottom={-5.5}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />

      {/* Cool rim light behind fighters to separate them from dark stands */}
      <directionalLight
        position={[0, 6.5, -7.5]}
        intensity={2.0}
        color="#bae6fd"
      />

      {/* Soft fill from camera-left */}
      <directionalLight
        position={[-7, 4.5, 6]}
        intensity={0.4}
        color="#e2e8f0"
      />

      {/* Subtle overhead arena spot (boosts during KO/victory) */}
      <spotLight
        ref={spotRef}
        position={[0, 14, 3]}
        angle={0.45}
        penumbra={0.75}
        intensity={90}
        distance={32}
        color="#fff7ed"
      />

      <group ref={leftBeamRef} position={[-5.5, 13, 0]} rotation={[0, 0, -0.34]}>
        <mesh position={[0, -6.2, 0]}>
          <coneGeometry args={[2.8, 12.4, 16, 1, true]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.035}
            depthWrite={false}
            blending={AdditiveBlending}
            side={2}
          />
        </mesh>
      </group>

      <group ref={rightBeamRef} position={[5.5, 13, 0]} rotation={[0, 0, 0.34]}>
        <mesh position={[0, -6.2, 0]}>
          <coneGeometry args={[2.8, 12.4, 16, 1, true]} />
          <meshBasicMaterial
            color="#ec4899"
            transparent
            opacity={0.035}
            depthWrite={false}
            blending={AdditiveBlending}
            side={2}
          />
        </mesh>
      </group>
    </group>
  );
}
