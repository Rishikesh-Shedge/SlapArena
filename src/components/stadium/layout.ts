export interface ChairSeat {
  x: number;
  y: number;
  z: number;
  facing: number;
  row: number;
  personVariant: number;
  skinIndex: number;
  hairIndex: number;
  shirtIndex: number;
  pantsIndex: number;
  action: 'idle' | 'clap' | 'cheer' | 'point';
  phase: number;
  speed: number;
}

/**
 * Generates 4-sided stadium seating matching the arena plan:
 * - Floor seats close to the platform (rows 0..1)
 * - Raked stands behind (rows 2..5)
 * - Aisles on all 4 sides (North, South, East, West center gaps)
 */
export function generateArenaSeats(seed = 17): ChairSeat[] {
  let n = seed;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const pick = (k: number) => Math.floor(rnd() * k);

  const out: ChairSeat[] = [];
  const rows = 6;
  const baseDist = 5.4;
  const rowDepth = 1.25;

  // 4 sides: South (+Z), North (-Z), East (+X), West (-X)
  for (let row = 0; row < rows; row++) {
    const dist = baseDist + row * rowDepth;
    const y = row < 2 ? 0 : (row - 1) * 0.65;
    const colsPerHalf = 5 + Math.floor(row * 0.7);
    const spacing = 1.02;

    for (const side of ['S', 'N', 'E', 'W'] as const) {
      for (const half of [-1, 1] as const) {
        for (let c = 0; c < colsPerHalf; c++) {
          // Leave central aisle gap (offset >= 1.15m from center axis)
          const along = half * (1.2 + c * spacing);
          if (Math.abs(along) > dist + 0.3) continue;

          let x = 0;
          let z = 0;
          if (side === 'S') {
            x = along;
            z = dist;
          } else if (side === 'N') {
            x = along;
            z = -dist;
          } else if (side === 'E') {
            x = dist;
            z = along;
          } else {
            x = -dist;
            z = along;
          }

          out.push({
            x,
            y,
            z,
            facing: Math.atan2(-x, -z),
            row,
            personVariant: pick(12),
            skinIndex: pick(5),
            hairIndex: pick(6),
            shirtIndex: pick(8),
            pantsIndex: pick(4),
            action: (['idle', 'clap', 'cheer', 'point'] as const)[pick(4)],
            phase: rnd() * 6.28,
            speed: 0.85 + rnd() * 0.55,
          });
        }
      }
    }
  }
  return out;
}
