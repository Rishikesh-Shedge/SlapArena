import { CanvasTexture, SRGBColorSpace } from 'three';

export interface FighterPalette {
  skin: string;
  cheek: string;
  hair: string;
  brows: string;
  shirt: string;
  shirtAccent: string;
  shorts: string;
  shoePrimary: string;
  shoeSole: string;
  eyeIris: string;
}

export const BEAST_PALETTE: FighterPalette = {
  skin: '#e7a97e',
  cheek: '#e07a5f',
  hair: '#3b2314',
  brows: '#18181b',
  shirt: '#ef4444',
  shirtAccent: '#facc15',
  shorts: '#2563eb',
  shoePrimary: '#dc2626',
  shoeSole: '#f8fafc',
  eyeIris: '#2563eb',
};

export const PROFESSOR_PALETTE: FighterPalette = {
  skin: '#ffd6ba',
  cheek: '#fb7185',
  hair: '#6b4423',
  brows: '#4a2c11',
  shirt: '#facc15',
  shirtAccent: '#7c3aed',
  shorts: '#7c3aed',
  shoePrimary: '#6d28d9',
  shoeSole: '#f8fafc',
  eyeIris: '#0f766e',
};

/**
 * Generates a subtle striped athletic fabric texture for jerseys and shorts.
 */
export function createJerseyTexture(
  baseColor: string,
  stripeColor: string,
  numberText?: string,
): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle fabric weave
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let y = 0; y < 256; y += 8) {
    ctx.fillRect(0, y, 256, 2);
  }

  // Side accent stripes
  ctx.fillStyle = stripeColor;
  ctx.fillRect(0, 210, 256, 22);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(0, 204, 256, 4);

  if (numberText) {
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 72px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numberText, 128, 120);
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}
