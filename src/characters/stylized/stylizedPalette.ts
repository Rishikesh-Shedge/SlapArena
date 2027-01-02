/**
 * Shared coordinate conversion and color palette from the Blender character script.
 * Blender coordinates (x, y, z) with Z-up and -Y front map to Three.js Y-up, +Z front: (x, z, -y).
 */
export function b2t(bx: number, by: number, bz: number): [number, number, number] {
  return [bx, bz, -by];
}

export const MAT = {
  ink: '#1a1116',
  skin1: '#f59e6e',
  skin2: '#99522e',
  skin3: '#c26e40',
  skin4: '#572917',
  white: '#faf7eb',
  iris: '#145cb8',
  pupil: '#030508',
  pink: '#f24d57',
  red: '#d1061f',
  blue: '#1f8ce0',
  darkBlue: '#0c0926',
  yellow: '#ff9e09',
  teal: '#00ad85',
  purple: '#38147a',
  pinkC: '#f2388c',
  brown: '#3b1f12',
  black: '#060508',
  hair: '#0c0606',
  hairRust: '#7a210c',
  lavender: '#ad9ec7',
  shoe: '#120e1a',
} as const;
