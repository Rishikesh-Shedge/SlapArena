import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { useGameStore } from '../store/useGameStore';

/**
 * Simple rotating 3D object used to verify the render loop and Zustand integration.
 */
export function RotatingObject() {
  const meshRef = useRef<Mesh>(null);
  const isPaused = useGameStore((state) => state.isPaused);
  const rotationSpeed = useGameStore((state) => state.rotationSpeed);

  useFrame((_, delta) => {
    if (!meshRef.current || isPaused) return;
    meshRef.current.rotation.y += delta * rotationSpeed;
    meshRef.current.rotation.x += delta * rotationSpeed * 0.4;
  });

  return (
    <mesh ref={meshRef} position={[0, 1.85, 0]} castShadow receiveShadow>
      <torusKnotGeometry args={[0.65, 0.22, 128, 32]} />
      <meshStandardMaterial color="#f97316" roughness={0.35} metalness={0.2} />
    </mesh>
  );
}
