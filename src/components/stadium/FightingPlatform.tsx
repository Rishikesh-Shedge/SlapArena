import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';
import {
  CanvasTexture,
  ExtrudeGeometry,
  MathUtils,
  Shape,
  SRGBColorSpace,
} from 'three';
import type { Group } from 'three';

export const PLATFORM_TOP = 1.0;

interface FightingPlatformProps {
  /** 0 = intact, 0..1 = fractured collapse into void, 1..0 = ground reset */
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

interface PlatformTile {
  cx: number;
  cz: number;
  nx: number;
  nz: number;
  dist: number;
  spinX: number;
  spinY: number;
  spinZ: number;
}

// 5x5 fractured slab grid matching the chamfered platform footprint
const PLATFORM_TILES: PlatformTile[] = (() => {
  const tiles: PlatformTile[] = [];
  const step = 1.44;
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      // Skip extreme corners so the fractured grid matches the chamfered octagon
      if (Math.abs(r) === 2 && Math.abs(c) === 2) continue;
      const cx = c * step;
      const cz = r * step;
      const dist = Math.hypot(cx, cz);
      const nx = dist > 0.01 ? cx / dist : 0;
      const nz = dist > 0.01 ? cz / dist : 0;
      const seed = (r + 3) * 7 + (c + 3) * 13;
      tiles.push({
        cx,
        cz,
        nx,
        nz,
        dist,
        spinX: ((seed % 5) - 2) * 0.9 + 0.6,
        spinY: ((seed % 7) - 3) * 0.5,
        spinZ: ((seed % 3) - 1) * 0.8 - 0.4,
      });
    }
  }
  return tiles;
})();

/**
 * Raised square platform with clipped corners (1m high), matte white floor,
 * soft blue hexagon lines, large "SLAP ARENA" logo, and realistic 21-tile
 * shockwave fracture + gravity collapse + reassembly.
 */
export function FightingPlatform({ shatterAmount = 0 }: FightingPlatformProps) {
  const tilesRef = useRef<Group>(null);
  const shockRingRef = useRef<Group>(null);

  const { platformGeo, logoTex } = useMemo(() => {
    const s = 3.8;
    const c = 1.15;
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
    if (!tilesRef.current || shatterAmount <= 0.005) return;

    tilesRef.current.children.forEach((child, idx) => {
      const tile = PLATFORM_TILES[idx];
      if (!tile) return;

      // Radial shockwave delay: center cracks and drops first, outer rim follows
      const delay = Math.min(0.22, tile.dist * 0.055);
      const localT = MathUtils.clamp((shatterAmount - delay) / (1 - delay), 0, 1);
      const dropT = MathUtils.clamp((localT - 0.12) / 0.88, 0, 1);

      const x = tile.cx + tile.nx * dropT * 2.2;
      const z = tile.cz + tile.nz * dropT * 2.2;
      // Initial upward jolt on impact, then realistic gravity acceleration below the floor
      const joltY = Math.sin(Math.min(1, localT / 0.22) * Math.PI) * 0.28;
      const y = 0.5 + joltY - dropT * dropT * 9.5;

      child.position.set(x, y, z);
      child.rotation.set(
        dropT * tile.spinX * 2.4,
        dropT * tile.spinY * 1.8,
        dropT * tile.spinZ * 2.4,
      );
      const s = Math.max(0.01, 1 - Math.max(0, dropT - 0.55) * 2.0);
      child.scale.setScalar(s);
    });

    if (shockRingRef.current) {
      const ringT = MathUtils.clamp(shatterAmount / 0.35, 0, 1);
      shockRingRef.current.scale.setScalar(0.4 + ringT * 5.2);
      shockRingRef.current.visible = ringT > 0 && ringT < 1;
    }
  });

  const isIntact = shatterAmount <= 0.005;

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
        <group>
          {/* Glowing impact shockwave ring at fracture moment */}
          <group ref={shockRingRef} position={[0, PLATFORM_TOP + 0.04, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.75, 1.05, 32]} />
              <meshBasicMaterial color="#fb923c" transparent opacity={0.85} />
            </mesh>
          </group>

          {/* 21 Fractured platform slabs collapsing under gravity & rising back on reset */}
          <group ref={tilesRef}>
            {PLATFORM_TILES.map((tile, idx) => (
              <group key={idx} position={[tile.cx, 0.5, tile.cz]}>
                <mesh castShadow receiveShadow>
                  <boxGeometry args={[1.38, 0.92, 1.38]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.55} metalness={0.35} />
                </mesh>
                <mesh position={[0, 0.47, 0]} receiveShadow>
                  <boxGeometry args={[1.36, 0.04, 1.36]} />
                  <meshStandardMaterial color="#f1f5f9" roughness={0.75} />
                </mesh>
                <mesh position={[0, 0.44, 0]}>
                  <boxGeometry args={[1.4, 0.03, 1.4]} />
                  <meshBasicMaterial color="#f97316" />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      )}
    </group>
  );
}
