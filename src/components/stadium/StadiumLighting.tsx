import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, Object3D } from 'three';
import type { Group, SpotLight } from 'three';
import { useMatchStore } from '../../store/useMatchStore';

/**
 * Championship stadium lighting with dynamic knockout/victory spotlight sweeps.
 */
export function StadiumLighting() {
  const spotRef = useRef<SpotLight>(null);
  const leftBeamRef = useRef<Group>(null);
  const rightBeamRef = useRef<Group>(null);

  const platformTarget = useMemo(() => {
    const obj = new Object3D();
    obj.position.set(0, 0.85, 0);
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
        ? 440 + Math.sin(t * 10) * 80
        : 360;
    }
  });

  return (
    <group>
      <primitive object={platformTarget} />

      <ambientLight intensity={0.85} color="#dbeafe" />
      <hemisphereLight args={['#cfd8ff', '#2a1450', 1.7]} />

      <directionalLight
        position={[4, 14, 8]}
        intensity={1.55}
        color="#f8fafc"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-camera-near={2}
        shadow-camera-far={32}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0005}
      />

      <spotLight
        ref={spotRef}
        position={[0, 14, 3]}
        angle={0.45}
        penumbra={0.7}
        intensity={360}
        distance={32}
        color="#ffffff"
      />

      <group ref={leftBeamRef} position={[-5.5, 13, 0]} rotation={[0, 0, -0.34]}>
        <mesh position={[0, -6.2, 0]}>
          <coneGeometry args={[2.8, 12.4, 16, 1, true]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.055}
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
            opacity={0.055}
            depthWrite={false}
            blending={AdditiveBlending}
            side={2}
          />
        </mesh>
      </group>
    </group>
  );
}
