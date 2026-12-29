import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';
import {
  CanvasTexture,
  ExtrudeGeometry,
  Shape,
  SRGBColorSpace,
} from 'three';
import type { Group } from 'three';

export const PLATFORM_TOP = 1.0;

interface FightingPlatformProps {
  /** 0 = intact, 0..1 = shattered & flying apart, rebuilds when returning to 0 */
  shatterAmount?: number;
}

function createPlatformLogoTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const g = c.getContext('2d')!;

  // Matte white floor
  g.fillStyle = '#f8fafc';
  g.fillRect(0, 0, 1024, 1024);

  // Soft blue hexagon grid
  g.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  g.lineWidth = 4;
  const r = 56;
  const dx = r * 1.5;
  const dy = r * Math.sqrt(3);
  for (let col = -1; col < 14; col++) {
    for (let row = -1; row < 14; row++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 === 0 ? 0 : dy / 2);
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.stroke();
    }
  }

  // Soft blue inner border
  g.strokeStyle = '#38bdf8';
  g.lineWidth = 14;
  g.strokeRect(44, 44, 936, 936);

  // Large original SLAP ARENA logo in center
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '900 128px system-ui, -apple-system, sans-serif';
  g.fillStyle = '#1d4ed8';
  g.fillText('SLAP ARENA', 512, 535);

  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

const SHARD_OFFSETS: [number, number, number][] = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2;
  return [Math.cos(a), 0.4 + (i % 3) * 0.35, Math.sin(a)];
});

/**
 * Raised square platform with clipped corners (1m high), matte white floor,
 * soft blue hexagon lines, large "SLAP ARENA" logo, and shatter/rebuild support.
 * No centre table or podium.
 */
export function FightingPlatform({ shatterAmount = 0 }: FightingPlatformProps) {
  const shardsRef = useRef<Group>(null);

  const { platformGeo, logoTex } = useMemo(() => {
    const s = 3.8;
    const c = 1.15; // clipped corner size
    const shape = new Shape();
    shape.moveTo(-s + c, -s);
    shape.lineTo(s - c, -s);
    shape.lineTo(s, -s + c);
    shape.lineTo(s, s - c);
    shape.lineTo(s - c, s);
    shape.lineTo(-s + c, s);
    shape.lineTo(-s, s - c);
    shape.lineTo(-s, -s + c);
    shape.closePath();

    const geo = new ExtrudeGeometry(shape, {
      depth: 0.96,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);

    const tex = createPlatformLogoTexture();
    return { platformGeo: geo, logoTex: tex };
  }, []);

  useEffect(() => {
    return () => {
      platformGeo.dispose();
      logoTex.dispose();
    };
  }, [platformGeo, logoTex]);

  useFrame(() => {
    if (!shardsRef.current || shatterAmount <= 0) return;
    shardsRef.current.children.forEach((child, idx) => {
      const dir = SHARD_OFFSETS[idx];
      child.position.set(
        dir[0] * shatterAmount * 6.5,
        0.5 + dir[1] * shatterAmount * 4.5 - shatterAmount * shatterAmount * 3.0,
        dir[2] * shatterAmount * 6.5,
      );
      child.rotation.set(
        shatterAmount * (idx + 1) * 1.4,
        shatterAmount * idx * 1.1,
        shatterAmount * 0.9,
      );
      child.scale.setScalar(Math.max(0.01, 1 - shatterAmount * 0.85));
    });
  });

  const isIntact = shatterAmount <= 0.01;

  return (
    <group>
      {/* Solid physics collider for the raised platform */}
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 0.5, 0]} visible={false}>
          <boxGeometry args={[7.6, 1.0, 7.6]} />
        </mesh>
      </RigidBody>

      {isIntact ? (
        <group>
          {/* Main chamfered platform body */}
          <mesh geometry={platformGeo} position={[0, 0.02, 0]} receiveShadow castShadow>
            <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.35} />
          </mesh>

          {/* Matte white top surface with soft blue hex grid & SLAP ARENA logo */}
          <mesh position={[0, PLATFORM_TOP + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[6.9, 6.9]} />
            <meshStandardMaterial map={logoTex} roughness={0.78} metalness={0.05} />
          </mesh>

          {/* Soft blue neon edge trim */}
          <mesh position={[0, PLATFORM_TOP - 0.03, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
            <ringGeometry args={[4.42, 4.56, 8]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      ) : (
        /* Shattered platform pieces flying apart & rebuilding */
        <group ref={shardsRef}>
          {SHARD_OFFSETS.map((_, idx) => (
            <mesh key={idx} position={[0, 0.5, 0]} castShadow>
              <coneGeometry args={[1.15, 0.5, 3]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.6} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
