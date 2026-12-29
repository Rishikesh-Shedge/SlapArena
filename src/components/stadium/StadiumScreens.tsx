import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace } from 'three';
import type { MeshBasicMaterial } from 'three';
import { useMatchStore } from '../../store/useMatchStore';

interface ScreenBuffer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D | null;
  texture: CanvasTexture;
}

/**
 * Three hanging overhead stadium screens displaying "SLAP ARENA" before the match
 * and live match HP + round timer during gameplay.
 */
export function StadiumScreens() {
  const lastDrawRef = useRef(0);
  const matRefs = useRef<(MeshBasicMaterial | null)[]>([null, null, null]);
  const bufferRef = useRef<ScreenBuffer | null>(null);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    bufferRef.current = { canvas, ctx, texture };

    matRefs.current.forEach((m) => {
      if (m) {
        m.map = texture;
        m.needsUpdate = true;
      }
    });

    return () => {
      texture.dispose();
      bufferRef.current = null;
    };
  }, []);

  useFrame(({ clock }) => {
    const buffer = bufferRef.current;
    if (!buffer || !buffer.ctx) return;

    const now = clock.getElapsedTime();
    if (now - lastDrawRef.current < 0.12) return;
    lastDrawRef.current = now;

    const { canvas, ctx, texture } = buffer;
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    const match = useMatchStore.getState();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (match.isInMatch) {
      const elapsedSec = Math.floor(
        ((match.matchStats.endTimeMs ?? Date.now()) - match.matchStats.startTimeMs) / 1000,
      );
      const mins = Math.floor(elapsedSec / 60);
      const secs = (elapsedSec % 60).toString().padStart(2, '0');

      ctx.font = '900 28px system-ui, sans-serif';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`ROUND ${match.round}  ·  ${mins}:${secs}`, w / 2, 54);

      ctx.font = '900 40px system-ui, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(
        `${match.fighters[1].hp} HP  vs  ${match.fighters[2].hp} HP`,
        w / 2,
        135,
      );

      ctx.font = '700 20px system-ui, sans-serif';
      ctx.fillStyle = '#facc15';
      ctx.fillText(
        match.phase === 'knockout' ? 'KNOCKOUT!' : 'SLAP ARENA LIVE',
        w / 2,
        202,
      );
    } else {
      ctx.font = '900 56px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('SLAP ARENA', w / 2, h / 2);
    }

    texture.needsUpdate = true;
  });

  const screenXPositions = [-8.2, 0, 8.2];

  return (
    <group>
      {screenXPositions.map((sx, idx) => (
        <group key={idx} position={[sx, 10.6, -13.5]}>
          <mesh>
            <boxGeometry args={[6.4, 3.3, 0.35]} />
            <meshStandardMaterial color="#090e1a" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.19]}>
            <planeGeometry args={[6.0, 2.95]} />
            <meshBasicMaterial
              ref={(el) => {
                matRefs.current[idx] = el;
              }}
              color="#ffffff"
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
