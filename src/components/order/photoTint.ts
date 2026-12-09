// Colours a photo of a white thobe in the customer's cloth. Pure, so it can be tested without a browser.
// The photo keeps its own light and shade: each pixel's brightness, measured against the lit white of the
// fabric, scales the cloth colour (in linear light). Dark cloth gets a little of the photo's sheen back,
// the way real dark fabric still catches the light.

const LIN = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
// linear light (0..1) to an sRGB byte through a lookup table, so tinting a frame needs no pow() per pixel
const OUT = new Uint8Array(4097);
for (let i = 0; i <= 4096; i++) {
  const l = i / 4096;
  const v = l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055;
  OUT[i] = Math.round(Math.min(1, Math.max(0, v)) * 255);
}
const toByte = (l: number) => OUT[l <= 0 ? 0 : l >= 1 ? 4096 : (l * 4096 + 0.5) | 0];

export type Shade = { y: Float32Array; ref: number };

/** Reads the photo's brightness once (linear luminance), and the brightness of its lit white fabric. */
export function shadeOf(px: Uint8ClampedArray): Shade {
  const n = px.length >> 2;
  const y = new Float32Array(n);
  const hist = new Uint32Array(512);
  let count = 0;
  for (let i = 0; i < n; i++) {
    const o = i << 2;
    const l = 0.2126 * LIN[px[o]] + 0.7152 * LIN[px[o + 1]] + 0.0722 * LIN[px[o + 2]];
    y[i] = l;
    if (px[o + 3] > 240) { hist[Math.min(511, (l * 511) | 0)]++; count++; }
  }
  // The lit fabric: the brightness that 92% of the solid thobe pixels stay under.
  let ref = 1, seen = 0;
  for (let b = 0; b < 512; b++) {
    seen += hist[b];
    if (seen >= count * 0.92) { ref = (b + 0.5) / 511; break; }
  }
  return { y, ref: Math.max(0.05, ref) };
}

export const hexRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

const SHEEN: Record<string, number> = { satin: 0.16, poly: 0.11, cotton: 0.07, wool: 0.05 };

/** Writes the photo in the cloth colour into `out` (same size as the source pixels). Alpha is kept. */
export function tint(src: Uint8ClampedArray, shade: Shade, out: Uint8ClampedArray, hex: string, mat = "cotton") {
  const [r8, g8, b8] = hexRgb(hex);
  const r = LIN[r8], g = LIN[g8], b = LIN[b8];
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const sheen = (SHEEN[mat] ?? 0.07) * Math.pow(1 - Math.min(1, lum), 1.5);
  const inv = 1 / shade.ref;
  const { y } = shade;
  for (let i = 0, n = y.length; i < n; i++) {
    const o = i << 2;
    const a = src[o + 3];
    out[o + 3] = a;
    if (a === 0) { out[o] = out[o + 1] = out[o + 2] = 0; continue; }
    const s = Math.min(1.25, y[i] * inv);
    const hi = s > 0.78 ? (s - 0.78) * (s - 0.78) * 4.5 * sheen : 0;
    out[o] = toByte(r * s + hi);
    out[o + 1] = toByte(g * s + hi);
    out[o + 2] = toByte(b * s + hi);
  }
}
