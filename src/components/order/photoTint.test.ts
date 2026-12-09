import { describe, expect, it } from "vitest";
import { shadeOf, tint } from "./photoTint";

// A tiny "photo": lit white fabric, a shadowed fold, an edge pixel and background.
const px = new Uint8ClampedArray([
  240, 238, 232, 255,
  240, 238, 232, 255,
  170, 168, 164, 255,
  200, 200, 200, 128,
  0, 0, 0, 0,
]);

describe("photo tint", () => {
  const sh = shadeOf(px);
  it("finds the lit white", () => {
    expect(sh.ref).toBeGreaterThan(0.8);
    expect(sh.ref).toBeLessThan(0.9);
  });
  it("keeps the cut-out and paints lit fabric in the swatch colour", () => {
    const out = new Uint8ClampedArray(px.length);
    tint(px, sh, out, "#5B4636", "cotton");
    expect([out[3], out[15], out[19]]).toEqual([255, 128, 0]);
    expect(Math.abs(out[0] - 0x5b)).toBeLessThanOrEqual(10); // a touch of sheen on dark cloth
    expect(Math.abs(out[1] - 0x46)).toBeLessThanOrEqual(10);
    expect(out[8]).toBeLessThan(out[0]); // the fold stays darker
  });
  it("leaves white cloth looking like the photo", () => {
    const out = new Uint8ClampedArray(px.length);
    tint(px, sh, out, "#F3F1EB");
    expect(Math.abs(out[0] - 243)).toBeLessThanOrEqual(6);
    expect(Math.abs(out[8] - 172)).toBeLessThanOrEqual(12);
  });
});
