import { RigidBody } from '@react-three/rapier';

/**
 * Floor and elevated 3D platform backed by Rapier fixed rigid bodies.
 */
export function TestPlatform() {
  return (
    <group>
      {/* Ground floor */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, -0.25, 0]} receiveShadow>
          <boxGeometry args={[24, 0.5, 24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>
      </RigidBody>

      {/* Simple 3D platform */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.6, 2.9, 0.5, 32]} />
          <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.15} />
        </mesh>
      </RigidBody>
    </group>
  );
}
