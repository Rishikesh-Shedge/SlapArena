import { useLayoutEffect, useMemo, useRef } from 'react';
import { Object3D } from 'three';
import type { InstancedMesh } from 'three';
import { generateArenaSeats } from './layout';

/**
 * Instanced stadium chairs on all 4 sides + raked stand risers + aisle barriers.
 */
export function Stands() {
  const seatMeshRef = useRef<InstancedMesh>(null);
  const backMeshRef = useRef<InstancedMesh>(null);

  const seats = useMemo(() => generateArenaSeats(), []);

  useLayoutEffect(() => {
    const seatMesh = seatMeshRef.current;
    const backMesh = backMeshRef.current;
    if (!seatMesh || !backMesh) return;

    const dummy = new Object3D();
    seats.forEach((s, i) => {
      // Chair seat cushion
      dummy.position.set(s.x, s.y + 0.36, s.z);
      dummy.rotation.set(0, s.facing, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      seatMesh.setMatrixAt(i, dummy.matrix);

      // Chair backrest (slightly behind seat along -facing)
      const bx = s.x - Math.sin(s.facing) * 0.22;
      const bz = s.z - Math.cos(s.facing) * 0.22;
      dummy.position.set(bx, s.y + 0.64, bz);
      dummy.rotation.set(0, s.facing, 0);
      dummy.updateMatrix();
      backMesh.setMatrixAt(i, dummy.matrix);
    });
    seatMesh.instanceMatrix.needsUpdate = true;
    backMesh.instanceMatrix.needsUpdate = true;
  }, [seats]);

  // Raked stand risers for rows 2..5 on all 4 sides
  const riserLevels = [
    { dist: 7.9, height: 0.65, width: 17.5 },
    { dist: 9.15, height: 1.3, width: 20.0 },
    { dist: 10.4, height: 1.95, width: 22.5 },
    { dist: 11.65, height: 2.6, width: 25.0 },
  ];

  return (
    <group>
      {/* Instanced Chair Seats */}
      <instancedMesh ref={seatMeshRef} args={[undefined, undefined, seats.length]}>
        <boxGeometry args={[0.52, 0.1, 0.48]} />
        <meshLambertMaterial color="#1e3a8a" />
      </instancedMesh>

      {/* Instanced Chair Backrests */}
      <instancedMesh ref={backMeshRef} args={[undefined, undefined, seats.length]}>
        <boxGeometry args={[0.52, 0.52, 0.1]} />
        <meshLambertMaterial color="#1d4ed8" />
      </instancedMesh>

      {/* 4-sided Raked Stand Tiers */}
      {riserLevels.map((lvl, idx) => (
        <group key={idx}>
          {/* North & South risers */}
          {[-1, 1].map((dir) => (
            <mesh
              key={`ns-${dir}`}
              position={[0, lvl.height / 2, dir * (lvl.dist + 0.6)]}
              receiveShadow
            >
              <boxGeometry args={[lvl.width, lvl.height, 1.3]} />
              <meshLambertMaterial color="#0f172a" />
            </mesh>
          ))}
          {/* East & West risers */}
          {[-1, 1].map((dir) => (
            <mesh
              key={`ew-${dir}`}
              position={[dir * (lvl.dist + 0.6), lvl.height / 2, 0]}
              receiveShadow
            >
              <boxGeometry args={[1.3, lvl.height, lvl.width]} />
              <meshLambertMaterial color="#0f172a" />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
