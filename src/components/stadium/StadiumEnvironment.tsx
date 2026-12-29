import { useMemo } from 'react';
import { RigidBody } from '@react-three/rapier';
import { Stands } from './Stands';

/**
 * Dark arena hall with 4-sided stands/aisles, overhead lighting truss,
 * blue accent tubes, and central skylight opening for Space Meteor.
 */
export function StadiumEnvironment() {
  const pillarAngles = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2),
    [],
  );

  return (
    <group>
      {/* Main dark hall floor */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, -0.25, 0]} receiveShadow>
          <cylinderGeometry args={[30, 30, 0.5, 48]} />
          <meshLambertMaterial color="#070b16" />
        </mesh>
      </RigidBody>

      {/* 4-sided chairs & raked stands with aisles */}
      <Stands />

      {/* Dark hall perimeter walls */}
      <mesh position={[0, 8, 0]}>
        <cylinderGeometry args={[25, 25, 16, 48, 1, true]} />
        <meshLambertMaterial color="#060913" side={1} />
      </mesh>

      {/* Supporting columns with blue accent tubes */}
      {pillarAngles.map((angle, idx) => {
        const x = Math.cos(angle) * 23.5;
        const z = Math.sin(angle) * 23.5;
        return (
          <group key={idx} position={[x, 7.5, z]} rotation={[0, -angle, 0]}>
            <mesh>
              <boxGeometry args={[1.0, 15, 1.2]} />
              <meshLambertMaterial color="#0f172a" />
            </mesh>
            <mesh position={[-0.55, 0, 0]}>
              <boxGeometry args={[0.08, 12.5, 0.18]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
          </group>
        );
      })}

      {/* Overhead lighting truss square + blue accent tubes */}
      <mesh position={[0, 14.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[8.0, 25, 48]} />
        <meshLambertMaterial color="#060913" side={2} />
      </mesh>

      <mesh position={[0, 14.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[8.0, 0.22, 8, 48]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[0, 13.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[8.0, 0.06, 8, 48]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
    </group>
  );
}
