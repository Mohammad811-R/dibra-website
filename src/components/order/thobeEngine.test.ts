import { describe, expect, it } from "vitest";
import { buildThobe, exposureFor, type ThobeLook } from "./thobeEngine";

const BASE: ThobeLook = { collar: "cR35", collarBtns: false, front: 0, cuff: 0, pocket: 1, side: 0, len: 0, fit: 1, btn: 0, base: "#F3F1EB", dark: false, mat: "satin" };

const LOOKS: ThobeLook[] = [
  BASE,
  { ...BASE, collar: "cQa", collarBtns: true, front: 1, cuff: 1, pocket: 2, side: 1, fit: 1.124, btn: 2, base: "#222225", dark: true, mat: "poly" },
  { ...BASE, collar: "cEm", front: 2, cuff: 2, pocket: 0, len: 1, fit: 0.884, base: "#7B6F63", dark: true, mat: "wool" },
  { ...BASE, collar: "cSq", collarBtns: true, pocket: 3, base: "#ECE4D3", mat: "cotton" },
  { ...BASE, collar: "cBd", collarBtns: true, cuff: 2 },
];

describe("buildThobe", () => {
  it.each(LOOKS.map((l) => [l.collar, l] as const))("builds a sound mesh (%s)", (_name, look) => {
    const m = buildThobe(look);
    const n = m.p.length / 3;
    expect(n).toBeGreaterThan(10000);
    expect(n).toBeLessThan(65536); // indices are 16-bit
    expect(m.n.length).toBe(m.p.length);
    expect(m.c.length).toBe(m.p.length);
    expect(m.m.length).toBe(m.p.length);
    expect(m.i.length % 3).toBe(0);
    for (const arr of [m.p, m.n, m.c, m.m]) for (let k = 0; k < arr.length; k++) expect(Number.isFinite(arr[k])).toBe(true);
    let max = 0;
    for (let k = 0; k < m.i.length; k++) if (m.i[k] > max) max = m.i[k];
    expect(max).toBeLessThan(n);
    // occlusion stays a shade, never black or brighter than lit
    for (let k = 0; k < m.m.length; k += 3) { expect(m.m[k]).toBeGreaterThanOrEqual(0.05); expect(m.m[k]).toBeLessThanOrEqual(1); }
  });

  it("stays inside the frame: hem on the floor line, collar top under 1.45 m, sleeves within the body's reach", () => {
    const m = buildThobe(BASE);
    let minY = Infinity; let maxY = -Infinity; let maxX = 0;
    for (let k = 0; k < m.p.length; k += 3) { minY = Math.min(minY, m.p[k + 1]); maxY = Math.max(maxY, m.p[k + 1]); maxX = Math.max(maxX, Math.abs(m.p[k])); }
    expect(minY).toBeGreaterThan(-0.01);
    expect(maxY).toBeLessThan(1.45);
    expect(maxX).toBeLessThan(0.4);
  });

  it("a looser fit is wider", () => {
    const width = (fit: number) => { const m = buildThobe({ ...BASE, fit }); let w = 0; for (let k = 0; k < m.p.length; k += 3) if (m.p[k + 1] < 0.3) w = Math.max(w, Math.abs(m.p[k])); return w; };
    expect(width(1.124)).toBeGreaterThan(width(1));
    expect(width(1)).toBeGreaterThan(width(0.884));
  });
});

describe("exposureFor", () => {
  it("brings light and dark cloth out near their own colour (darker cloth needs no more light than the curve asks)", () => {
    const white = exposureFor(0.88); const mid = exposureFor(0.17); const black = exposureFor(0.016);
    for (const e of [white, mid, black]) { expect(e).toBeGreaterThan(0.3); expect(e).toBeLessThan(2); }
    expect(mid).toBeLessThan(white);
  });
});
