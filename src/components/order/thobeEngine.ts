/* eslint-disable */
// @ts-nocheck
// The order steps' 3D thobe: a mesh built in code from the order (fit, collar, front, cuff, pockets, length, cloth)
// and a small WebGL renderer with studio light. Kept free of React so it can be rendered and tested on its own.

export interface ThobeLook {
  collar: "cR3" | "cR35" | "cR4" | "cSq" | "cQa" | "cBd" | "cEm";
  collarBtns: boolean;
  front: number;
  cuff: number;
  pocket: number;
  side: number;
  len: number;
  fit: number;
  btn: number;
  base: string;
  dark: boolean;
  mat: "satin" | "poly" | "cotton" | "wool";
}

export interface ThobeMesh {
  p: Float32Array;
  n: Float32Array;
  c: Float32Array;
  m: Float32Array;
  i: Uint16Array;
}

const BUTTON_FILL = ["#F4F0E6", "#5A4030", "#A9A6A0"];
const TAU = Math.PI * 2;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const sstep = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lin = (h) => [1, 3, 5].map((k) => Math.pow(parseInt(h.slice(k, k + 2), 16) / 255, 2.2));
const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// Smooth value noise, for the small unevenness every real cloth has.
const hash3 = (i, j, k) => {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const vnoise = (x, y, z) => {
  const i = Math.floor(x); const j = Math.floor(y); const k = Math.floor(z);
  let fx = x - i; let fy = y - j; let fz = z - k;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const L = (a, b, t) => a + (b - a) * t;
  return L(
    L(L(hash3(i, j, k), hash3(i + 1, j, k), fx), L(hash3(i, j + 1, k), hash3(i + 1, j + 1, k), fx), fy),
    L(L(hash3(i, j, k + 1), hash3(i + 1, j, k + 1), fx), L(hash3(i, j + 1, k + 1), hash3(i + 1, j + 1, k + 1), fx), fy),
    fz,
  );
};

// A smooth curve through table rows [y, ...values] (cubic Hermite with finite-difference slopes).
const spline = (rows) => (y) => {
  const n = rows.length;
  let i = 0;
  while (i < n - 2 && rows[i + 1][0] < y) i++;
  const a = rows[i]; const b = rows[i + 1];
  const h = b[0] - a[0];
  const t = clamp01((y - a[0]) / h);
  const t2 = t * t; const t3 = t2 * t;
  const h00 = 2 * t3 - 3 * t2 + 1; const h10 = t3 - 2 * t2 + t; const h01 = -2 * t3 + 3 * t2; const h11 = t3 - t2;
  const out = [];
  for (let c = 1; c < a.length; c++) {
    const m = (k) => { const p = rows[Math.max(0, k - 1)]; const q = rows[Math.min(n - 1, k + 1)]; return (q[c] - p[c]) / (q[0] - p[0]); };
    out.push(h00 * a[c] + h10 * h * m(i) + h01 * b[c] + h11 * h * m(i + 1));
  }
  return out;
};

// The body of a regular-fit thobe, from the hem (y = 0) to the neck, in metres:
// [y, half width, front depth, back depth, squareness of the cross-section].
const BODY = spline([
  [0.0, 0.272, 0.204, 0.214, 2.0],
  [0.2, 0.26, 0.196, 0.205, 2.02],
  [0.4, 0.247, 0.187, 0.196, 2.05],
  [0.6, 0.234, 0.177, 0.187, 2.1],
  [0.8, 0.221, 0.166, 0.177, 2.15],
  [0.92, 0.212, 0.159, 0.17, 2.2],
  [1.02, 0.204, 0.155, 0.161, 2.25],
  [1.12, 0.2, 0.152, 0.154, 2.3],
  [1.19, 0.201, 0.15, 0.15, 2.35],
  [1.24, 0.207, 0.144, 0.145, 2.4],
  [1.262, 0.212, 0.138, 0.141, 2.4],
  [1.285, 0.2145, 0.131, 0.135, 2.38],
  [1.3, 0.213, 0.126, 0.131, 2.35],
  [1.315, 0.2075, 0.12, 0.125, 2.3],
  [1.327, 0.1995, 0.115, 0.12, 2.25],
  [1.337, 0.19, 0.111, 0.115, 2.2],
  [1.347, 0.177, 0.106, 0.11, 2.15],
  [1.36, 0.158, 0.1, 0.104, 2.1],
  [1.37, 0.141, 0.093, 0.096, 2.05],
  [1.38, 0.122, 0.086, 0.088, 2.0],
  [1.388, 0.105, 0.08, 0.081, 2.0],
  [1.394, 0.092, 0.076, 0.077, 2.0],
]);

export function buildThobe(o: ThobeLook): ThobeMesh {
  const P = []; const C = []; const M = []; const I = [];
  const base = lin(o.base || "#F3F1EB");
  const BF = lin(BUTTON_FILL[o.btn || 0] || BUTTON_FILL[0]);
  let KIND = 1;
  const V = (x, y, z, col, ao, gs) => {
    const cc = col || base;
    P.push(x, y, z); C.push(cc[0], cc[1], cc[2]); M.push(ao == null ? 1 : ao, gs || 0, KIND);
    return P.length / 3 - 1;
  };
  const Q = (a, b, c, d) => { I.push(a, b, c, a, c, d); };
  const fit = o.fit || 1;
  const yHem = o.len === 1 ? 0.075 : 0.0;

  // ---- body: cross-section, hanging folds, small unevenness ----
  const fk = (y) => (y < 1.25 ? fit : 1 + (fit - 1) * clamp01((1.36 - y) / 0.11));
  const bodyBase = (t, y) => {
    const pr = BODY(y); const k = fk(y); const kz = 1 + (k - 1) * 0.6;
    const s = Math.sin(t); const c = Math.cos(t);
    const rx = pr[0] * k; const rz = (c >= 0 ? pr[1] : pr[2]) * kz; const n = pr[3];
    const as = Math.abs(s); const ac = Math.abs(c);
    const r = Math.pow(Math.pow(as / rx, n) + Math.pow(ac / rz, n), -1 / n);
    const x = r * s; const z = r * c;
    let nx = Math.pow(Math.abs(x) / rx, n - 1) / rx * Math.sign(s);
    let nz = Math.pow(Math.abs(z) / rz, n - 1) / rz * Math.sign(c);
    const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
    return [x, z, nx, nz];
  };
  // Folds: about 13 flutes round the hem, broad on the outside and tighter in the valleys,
  // starting at the hips and deepening to the hem. A looser fit has more cloth, so deeper folds.
  const NF = 13;
  const ph = (t, y) => NF * t + 1.1 * Math.sin(t + 0.4) + 0.75 * Math.sin(2 * t + 2.2 + 0.8 * y) + 0.5 * Math.sin(3 * t + 0.9 - 1.3 * y) + 0.3 * Math.sin(5 * t + 4.0 + 2.2 * y);
  const fprof = (q) => Math.cos(q) - 0.26 * Math.cos(2 * q);
  const A0 = 0.019 * Math.max(0.55, 1 + (fit - 1) * 3.5);
  const fstart = (t) => 0.97 + 0.07 * Math.sin(2 * t + 0.5) + 0.05 * Math.sin(3 * t + 2.0);
  const famp = (t, y) => {
    const g = sstep(fstart(t), 0.3, y);
    const s2 = Math.sin(t) * Math.sin(t);
    const side = 0.76 + 0.32 * s2 + 0.12 * Math.sin(3 * t + 1.2) + 0.1 * Math.sin(4 * t + 0.7) + 0.09 * Math.sin(9 * t + 2.1);
    const drag = 0.0026 * sstep(1.24, 1.12, y) * sstep(0.72, 1.0, y) * s2;
    return A0 * g * side * (1 + 0.2 * clamp01((0.3 - y) / 0.3)) + drag;
  };
  const foldD = (t, y) => famp(t, y) * fprof(ph(t, y));
  const cw = (y) => 1 - sstep(1.3, 1.365, y);
  const crum = (x, y, z) => (vnoise(x * 9 + 3.1, y * 6.5, z * 9 + 7.7) - 0.5) * 0.0026 + (vnoise(x * 24 + 11.0, y * 15, z * 24) - 0.5) * 0.0011;
  const bp = (t, y) => {
    const b = bodyBase(t, y);
    const d = foldD(t, y) + crum(b[0], y, b[1]) * cw(y);
    return [b[0] + b[2] * d, y, b[1] + b[3] * d];
  };
  const ys = [];
  for (let y = yHem; y < 1.2; y += 0.0125) ys.push(y);
  [1.2, 1.214, 1.228, 1.242, 1.256, 1.27, 1.284, 1.297, 1.309, 1.32, 1.33, 1.339, 1.347, 1.355, 1.362, 1.369, 1.375, 1.381, 1.386, 1.39, 1.394].forEach((y) => ys.push(y));
  const NB = 168;
  let prev = null; let hemRow = null;
  ys.forEach((y) => {
    const row = [];
    for (let j = 0; j < NB; j++) {
      const t = (j / NB) * TAU;
      const q = bp(t, y);
      const cav = (foldD(t - 0.1, y) + foldD(t + 0.1, y)) / 2 - foldD(t, y);
      let ao = 1 - 0.5 * clamp01(cav / 0.022);
      ao *= 1 - 0.3 * Math.exp(-Math.pow((1.394 - y) / 0.009, 2));
      row.push(V(q[0], q[1], q[2], base, ao));
    }
    if (prev) for (let j = 0; j < NB; j++) Q(prev[j], prev[(j + 1) % NB], row[(j + 1) % NB], row[j]);
    else hemRow = row;
    prev = row;
  });

  // Surface helpers: a point at angle t (or at x across the front/back) lifted off the cloth.
  const ang = (t, y, off) => {
    const p0 = bp(t, y); const p1 = bp(t + 0.002, y); const p2 = bp(t, y + 0.002);
    let n = crs([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]]);
    n = nrm(n);
    if (n[0] * p0[0] + n[2] * p0[2] < 0) n = n.map((v) => -v);
    const h = Math.hypot(n[0], n[2]) || 1;
    return [p0[0] + n[0] * off, p0[1] + n[1] * off, p0[2] + n[2] * off, n[0] / h, n[2] / h];
  };
  const thetaAt = (x, y, back) => {
    const ax = Math.abs(x);
    let lo = back ? Math.PI / 2 : 0; let hi = back ? Math.PI : Math.PI / 2;
    for (let k = 0; k < 22; k++) {
      const mid = (lo + hi) / 2; const bx = bodyBase(mid, y)[0];
      if ((bx < ax) !== back) lo = mid; else hi = mid;
    }
    const t = (lo + hi) / 2;
    return x < 0 ? -t : t;
  };
  const surf = (x, y, back, off) => ang(thetaAt(x, y, back), y, off);
  const strip = (pts, w, col, ao, closed) => {
    const n = pts.length; let first = null; let last = null;
    for (let k = 0; k < n; k++) {
      const p = pts[k]; const q = pts[closed ? (k + 1) % n : Math.min(k + 1, n - 1)]; const r = pts[closed ? (k - 1 + n) % n : Math.max(k - 1, 0)];
      const tx = q[0] - r[0]; const ty = q[1] - r[1]; const tz = q[2] - r[2];
      let sx = ty * p[4]; let sy = tz * p[3] - tx * p[4]; let sz = -ty * p[3];
      const sl = Math.hypot(sx, sy, sz) || 1; sx *= w / 2 / sl; sy *= w / 2 / sl; sz *= w / 2 / sl;
      const a = V(p[0] - sx, p[1] - sy, p[2] - sz, col, ao); const b = V(p[0] + sx, p[1] + sy, p[2] + sz, col, ao);
      if (last) Q(last[0], last[1], b, a);
      else first = [a, b];
      last = [a, b];
    }
    if (closed && first) Q(last[0], last[1], first[1], first[0]);
  };
  const disc = (p, r, col, lift, gs) => {
    const nx = p[3]; const nz = p[4];
    const ux = nz; const uz = -nx;
    const cx = p[0] + nx * lift; const cz = p[2] + nz * lift;
    const ctr = V(cx + nx * r * 0.32, p[1], cz + nz * r * 0.32, col, 1, gs);
    const ring = [];
    for (let k = 0; k < 16; k++) { const t = (k / 16) * TAU; ring.push(V(cx + ux * Math.cos(t) * r, p[1] + Math.sin(t) * r, cz + uz * Math.cos(t) * r, col, 0.8, gs)); }
    for (let k = 0; k < 16; k++) I.push(ctr, ring[k], ring[(k + 1) % 16]);
  };
  const line = (x0, y0, x1, y1, w, ao, back, off, steps) => {
    const pts = []; const n = steps || 12;
    for (let k = 0; k <= n; k++) pts.push(surf(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, back, off));
    strip(pts, w, base, ao, false);
  };

  // hem: stitch line and the turned edge
  { const pts = []; for (let j = 0; j < NB; j++) pts.push(ang((j / NB) * TAU, yHem + 0.028, 0.0011)); strip(pts, 0.0022, base, 0.76, true); }
  KIND = 0;
  {
    const inner = [];
    for (let j = 0; j < NB; j++) {
      const t = (j / NB) * TAU; const q = ang(t, yHem, -0.0045);
      inner.push(V(q[0], yHem + 0.004, q[2], base, 0.5));
    }
    for (let j = 0; j < NB; j++) Q(hemRow[j], hemRow[(j + 1) % NB], inner[(j + 1) % NB], inner[j]);
    // inside of the neck
    const ctr = V(0, 1.38, 0, base, 0.18); const ring = [];
    for (let j = 0; j < 48; j++) { const t = (j / 48) * TAU; ring.push(V(0.084 * Math.sin(t), 1.392, 0.071 * Math.cos(t), base, 0.3)); }
    for (let j = 0; j < 48; j++) I.push(ctr, ring[j], ring[(j + 1) % 48]);
  }
  KIND = 1;
  // seams: back yoke, shoulders, sides
  { const pts = []; for (let j = 0; j <= 56; j++) pts.push(ang(Math.PI * 0.62 + (j / 56) * Math.PI * 0.76, 1.262, 0.0011)); strip(pts, 0.0024, base, 0.74, false); }
  for (const sd of [1, -1]) {
    const sh = []; [1.393, 1.39, 1.386, 1.38, 1.373, 1.366, 1.358, 1.35, 1.342, 1.334, 1.326].forEach((y) => sh.push(ang(sd * (Math.PI / 2 + 0.2), y, 0.0011)));
    strip(sh, 0.0022, base, 0.76, false);
    const sd2 = []; for (let k = 0; k <= 48; k++) { const y = 1.1 - (k / 48) * (1.1 - yHem - 0.03); sd2.push(ang(sd * Math.PI / 2, y, 0.001)); }
    strip(sd2, 0.002, base, 0.8, false);
  }
  // front: placket band, buttons or zip
  if (o.front === 2) {
    line(0, 1.388, 0, 1.06, 0.004, 0.5, false, 0.0014, 20);
    KIND = 0;
    disc(surf(0, 1.372, false, 0.003), 0.0052, lin("#B9B6AE"), 0.001, 1);
    strip([surf(0, 1.369, false, 0.0034), surf(0, 1.36, false, 0.0032)], 0.0042, lin("#B9B6AE"), 0.95, false);
    KIND = 1;
  } else {
    const band = []; for (let k = 0; k <= 22; k++) band.push(surf(0, 1.388 - (k / 22) * (1.388 - 1.07), false, 0.0021));
    strip(band, 0.034, base, 1, false);
    line(-0.0162, 1.388, -0.0162, 1.07, 0.0019, 0.64, false, 0.0026, 22);
    line(0.0162, 1.388, 0.0162, 1.07, 0.0019, 0.64, false, 0.0026, 22);
    line(-0.0162, 1.07, 0, 1.056, 0.0019, 0.7, false, 0.0026, 4);
    line(0, 1.056, 0.0162, 1.07, 0.0019, 0.7, false, 0.0026, 4);
    if (o.front === 1) { KIND = 0; [1.345, 1.275, 1.205, 1.135].forEach((y) => disc(surf(0, y, false, 0.0024), 0.0068, BF, 0.0018, 1)); KIND = 1; }
  }
  // chest pocket on the wearer's left
  if (o.pocket === 1 || o.pocket === 2) {
    const x0 = 0.068; const x1 = 0.158; const yT = 1.212; const yB = 1.112;
    const per = [];
    const add = (x, yy) => per.push([x, yy]);
    for (let k = 0; k <= 9; k++) add(x0 + ((x1 - x0) * k) / 9, yT);
    if (o.pocket === 1) {
      for (let k = 1; k <= 9; k++) add(x1, yT - ((yT - yB) * k) / 9);
      for (let k = 1; k <= 9; k++) add(x1 - ((x1 - x0) * k) / 9, yB);
      for (let k = 1; k < 9; k++) add(x0, yB + ((yT - yB) * k) / 9);
    } else {
      const yS = yB + 0.018; const xm = (x0 + x1) / 2;
      for (let k = 1; k <= 7; k++) add(x1, yT - ((yT - yS) * k) / 7);
      for (let k = 1; k <= 4; k++) add(x1 - ((x1 - xm) * k) / 4, yS - ((yS - yB + 0.004) * k) / 4);
      for (let k = 1; k <= 4; k++) add(xm - ((xm - x0) * k) / 4, yB - 0.004 + ((yS - yB + 0.004) * k) / 4);
      for (let k = 1; k < 7; k++) add(x0, yS + ((yT - yS) * k) / 7);
    }
    const cx = (x0 + x1) / 2; const cy = (yT + yB) / 2;
    const cp = surf(cx, cy, false, 0.0026); const ctr = V(cp[0], cp[1], cp[2], base, 1);
    const ring = per.map((q) => { const s2 = surf(q[0], q[1], false, 0.0026); return V(s2[0], s2[1], s2[2], base, 0.97); });
    for (let k = 0; k < ring.length; k++) I.push(ctr, ring[(k + 1) % ring.length], ring[k]);
    strip(per.map((q) => surf(q[0], q[1], false, 0.0031)), 0.0022, base, 0.7, true);
    line(x0, yT - 0.013, x1, yT - 0.013, 0.0019, 0.8, false, 0.0031, 9);
  } else if (o.pocket === 3) {
    line(0.072, 1.2, 0.152, 1.2, 0.003, 0.45, false, 0.0014, 9);
  }
  if (o.side === 1) {
    for (const sd of [1, -1]) { const pts = []; for (let k = 0; k <= 12; k++) pts.push(ang(sd * (Math.PI / 2 - 0.2), 0.94 - k * 0.0135, 0.0014)); strip(pts, 0.004, base, 0.42, false); }
  }

  // ---- sleeves: set into the shoulder, hanging close to the body, soft folds at the elbow and above the cuff ----
  const ARMS = [];
  const sleeve = (S) => {
    KIND = 2;
    const kf = 1 + (fit - 1) * 0.7;
    const J = [S * 0.172 * (1 + (fit - 1) * 0.5), 1.268, 0.0];
    const E = [S * (0.238 + 0.06 * (fit - 1)), 1.0, -0.016];
    const W = [S * (0.294 + 0.09 * (fit - 1)), 0.742, 0.03];
    const r0 = 0.06 * kf; const rw = 0.047 * (1 + (fit - 1) * 0.5);
    const cap = r0 * 0.8;
    const ud = nrm([-S * 0.35, 1, 0]);
    const P0 = [J[0] + ud[0] * cap, J[1] + ud[1] * cap, J[2] + ud[2] * cap];
    // centre line: a Catmull-Rom curve through the dome top, the shoulder joint, the elbow and the wrist
    const K = [[2 * P0[0] - J[0], 2 * P0[1] - J[1], 2 * P0[2] - J[2]], P0, J, E, W, [2 * W[0] - E[0], 2 * W[1] - E[1], 2 * W[2] - E[2]]];
    const cr = (a, b, c, d, t) => [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t * t * t));
    const pts = [];
    for (let sg = 0; sg < 3; sg++) for (let k = 0; k < 60; k++) pts.push(cr(K[sg], K[sg + 1], K[sg + 2], K[sg + 3], k / 60));
    pts.push(W.slice());
    const acc = [0];
    for (let k = 1; k < pts.length; k++) acc.push(acc[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1], pts[k][2] - pts[k - 1][2]));
    const Lg = acc[acc.length - 1]; const sJ = acc[60];
    const cl = (s) => {
      const ss = Math.max(0, Math.min(Lg, s));
      let k = 0; while (k < acc.length - 2 && acc[k + 1] < ss) k++;
      const f = (ss - acc[k]) / (acc[k + 1] - acc[k] || 1);
      const a = pts[k]; const b = pts[k + 1];
      return { c: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f], d: nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]) };
    };
    ARMS.push({ J, E, W, r0, rw });
    const cuffLen = o.cuff === 2 ? 0.09 : o.cuff === 1 ? 0.064 : 0.05;
    const sC = Lg - cuffLen;
    const NS = 44;
    const ss = [];
    for (let k = 0; k <= 10; k++) ss.push(sJ * (1 - Math.cos((k / 10) * Math.PI / 2)));
    for (let k = 1; k <= 52; k++) ss.push(sJ + ((sC - 0.004 - sJ) * k) / 52);
    ss.push(sC - 0.002, sC, sC + 0.002, sC + 0.005);
    if (o.cuff === 2) ss.push(Lg - 0.047, Lg - 0.045, Lg - 0.043);
    ss.push(sC + (Lg - sC) * 0.5, Lg - 0.009, Lg - 0.004, Lg - 0.0015, Lg);
    ss.sort((p, q) => p - q);
    const uOf = (s) => (s - sJ) / (Lg - sJ);
    const rad = (s) => {
      if (s < sJ) { const q = (sJ - s) / sJ; return r0 * Math.sqrt(Math.max(0, 1 - q * q)); }
      if (s >= sC) { const lip = s > Lg - 0.004 ? (s - (Lg - 0.004)) / 0.004 : 0; return rw + 0.0014 - 0.0034 * lip * lip; }
      const u = uOf(s);
      return r0 + (rw - r0) * Math.pow(u, 0.85) + 0.0035 * Math.sin(u * Math.PI);
    };
    // wrinkle: share of the radius pushed out (+) or in (-); inn = how much the point faces the body, frt = faces front
    const uC = uOf(sC);
    const wr = (s, th, inn, frt) => {
      if (s <= sJ + 0.004 || s >= sC) return 0;
      const u = uOf(s);
      const on = sstep(0, 0.14, u) * (1 - sstep(uC - 0.012, uC, u));
      const lw = 0.026 * Math.sin(3 * th + 1.3 + 2.4 * u) * (0.55 + 0.45 * u) + 0.012 * Math.sin(5 * th + 0.4 - 3.1 * u);
      const eF = Math.pow(Math.max(0, 0.15 + 0.6 * inn + 0.5 * frt), 1.5);
      const eu = (u - 0.47) * (1 + 0.25 * Math.sin(th * 2 + 0.7));
      const el = Math.exp(-Math.pow(eu / 0.085, 2)) * eF * 0.032 * Math.sin(eu * 62 + 1.9 * inn + 0.9 * frt + 0.6 * Math.sin(3 * th));
      const sq = (u - (uC - 0.06)) * (1 + 0.3 * Math.sin(th + 1.1));
      const st = Math.exp(-Math.pow(sq / 0.04, 2)) * 0.026 * Math.sin(sq * 80 + 1.2 * Math.sin(th + 0.5));
      return on * (lw + el + st);
    };
    const aoS = (s) => {
      if (s > sC - 0.003 && s < sC + 0.004) return 0.62;
      if (o.cuff === 2 && s > Lg - 0.048 && s < Lg - 0.042) return 0.72;
      if (s > Lg - 0.0016) return 0.85;
      return 1;
    };
    // a frame carried along the curve without twisting; a points out from the body, b to the front
    let fa = null;
    let pr = null; let pole = null;
    const rings = [];
    ss.forEach((s, idx) => {
      const g = cl(s); const d = g.d;
      if (!fa) fa = nrm(crs(d, [0, 0, S]).map((v) => -v));
      fa = nrm([fa[0] - d[0] * dot3(fa, d), fa[1] - d[1] * dot3(fa, d), fa[2] - d[2] * dot3(fa, d)]);
      const bb = crs(d, fa);
      const r = rad(s);
      if (idx === 0) { pole = V(g.c[0], g.c[1], g.c[2], base, 1); rings.push(null); return; }
      const row = [];
      for (let j = 0; j < NS; j++) {
        const th = (j / NS) * TAU; const ca = Math.cos(th); const sa = Math.sin(th);
        const dir = [fa[0] * ca + bb[0] * sa, fa[1] * ca + bb[1] * sa, fa[2] * ca + bb[2] * sa];
        const inn = -(dir[0] * S); const frt = dir[2];
        const w = wr(s, th, inn, frt);
        const ka = 0.95; const kb = 1.05;
        const rr = r * (1 + w) + (s > sJ && s < sC ? (vnoise(g.c[0] * 14 + dir[0] * 9 + 5.0, g.c[1] * 9 + dir[1] * 9, g.c[2] * 14 + dir[2] * 9) - 0.5) * 0.0032 : 0);
        const ox = (fa[0] * ca * ka + bb[0] * sa * kb) * rr; const oy = (fa[1] * ca * ka + bb[1] * sa * kb) * rr; const oz = (fa[2] * ca * ka + bb[2] * sa * kb) * rr;
        const wl = wr(s - 0.012, th, inn, frt); const wh = wr(s + 0.012, th, inn, frt);
        const cav = clamp01(((wl + wh) / 2 - w) / 0.03);
        row.push(V(g.c[0] + ox, g.c[1] + oy, g.c[2] + oz, base, aoS(s) * (1 - 0.4 * cav) * (1 - 0.25 * clamp01(-w / 0.04))));
      }
      if (!pr) for (let j = 0; j < NS; j++) I.push(pole, row[(j + 1) % NS], row[j]);
      else for (let j = 0; j < NS; j++) Q(pr[j], pr[(j + 1) % NS], row[(j + 1) % NS], row[j]);
      pr = row;
      rings.push({ c: g.c, d, a: fa, b: bb, r, s });
    });
    KIND = 0;
    // the opening: a short dark tube going in, then a cap
    const last = rings[rings.length - 1];
    const ci = [last.c[0] - last.d[0] * 0.03, last.c[1] - last.d[1] * 0.03, last.c[2] - last.d[2] * 0.03];
    const ri = last.r - 0.0022; const inner = []; const mid = [];
    for (let j = 0; j < NS; j++) {
      const th = (j / NS) * TAU; const ca = Math.cos(th) * 0.95; const sa = Math.sin(th) * 1.05;
      const cm = [last.c[0] - last.d[0] * 0.006, last.c[1] - last.d[1] * 0.006, last.c[2] - last.d[2] * 0.006];
      mid.push(V(cm[0] + (last.a[0] * ca + last.b[0] * sa) * ri, cm[1] + (last.a[1] * ca + last.b[1] * sa) * ri, cm[2] + (last.a[2] * ca + last.b[2] * sa) * ri, base, 0.55));
      inner.push(V(ci[0] + (last.a[0] * ca + last.b[0] * sa) * ri, ci[1] + (last.a[1] * ca + last.b[1] * sa) * ri, ci[2] + (last.a[2] * ca + last.b[2] * sa) * ri, base, 0.2));
    }
    // the rim gets its own vertices for the inside, so the outside keeps its light
    const rimIn = pr.map((v) => V(P[v * 3], P[v * 3 + 1], P[v * 3 + 2], base, 0.8));
    for (let j = 0; j < NS; j++) { Q(rimIn[j], rimIn[(j + 1) % NS], mid[(j + 1) % NS], mid[j]); Q(mid[j], mid[(j + 1) % NS], inner[(j + 1) % NS], inner[j]); }
    const ctr = V(ci[0], ci[1], ci[2], base, 0.12);
    for (let j = 0; j < NS; j++) I.push(ctr, inner[j], inner[(j + 1) % NS]);
    // cuff stitch lines
    const ringPts = (s, off) => {
      const g = cl(s); let best = rings[1]; for (const R of rings) if (R && Math.abs(R.s - s) < Math.abs(best.s - s)) best = R;
      const out = [];
      for (let j = 0; j < NS; j++) {
        const th = (j / NS) * TAU; const ca = Math.cos(th) * 0.95; const sa = Math.sin(th) * 1.05; const r = rad(s) + off;
        const dx = best.a[0] * ca + best.b[0] * sa; const dz = best.a[2] * ca + best.b[2] * sa; const h = Math.hypot(dx, dz) || 1;
        out.push([g.c[0] + (best.a[0] * ca + best.b[0] * sa) * r, g.c[1] + (best.a[1] * ca + best.b[1] * sa) * r, g.c[2] + (best.a[2] * ca + best.b[2] * sa) * r, dx / h, dz / h]);
      }
      return out;
    };
    KIND = 0;
    strip(ringPts(sC + 0.006, 0.0009), 0.0016, base, 0.78, true);
    strip(ringPts(Lg - 0.006, 0.0009), 0.0016, base, 0.78, true);
    if (o.cuff === 1) {
      const s = Lg - cuffLen / 2; const g = cl(s);
      let dir = [S * 0.35, 0, 0.94]; const dd = dot3(dir, g.d);
      dir = nrm([dir[0] - g.d[0] * dd, dir[1] - g.d[1] * dd, dir[2] - g.d[2] * dd]);
      const r = rad(s) * 1.02 + 0.001; const hl = Math.hypot(dir[0], dir[2]) || 1;
      disc([g.c[0] + dir[0] * r, g.c[1] + dir[1] * r, g.c[2] + dir[2] * r, dir[0] / hl, dir[2] / hl], 0.0072, lin("#C9C6BF"), 0.0022, 1);
    }
  };
  sleeve(1); sleeve(-1);

  // ---- collar ----
  KIND = 0;
  const kind = o.collar || "cR35";
  const H = { cR3: 0.03, cR35: 0.035, cR4: 0.04, cSq: 0.035, cBd: 0.018, cQa: 0.018 };
  if (kind !== "cEm") {
    const h = H[kind] || 0.035; const y0 = 1.387; const g = 0.06; const NC = 72;
    const square = kind === "cSq";
    const hh = (t) => {
      if (square) return h;
      const dd = Math.min(t - g, TAU - g - t);
      const w = kind === "cBd" || kind === "cQa" ? 0.2 : 0.34;
      return h * (1 - 0.55 * Math.pow(Math.max(0, 1 - dd / w), 2));
    };
    const RX = 0.0835; const RZ = 0.0735;
    const rows = [[], [], [], []]; const rowsIn = [];
    for (let j = 0; j <= NC; j++) {
      const t = g + ((TAU - 2 * g) * j) / NC; const tp = y0 + hh(t); const st = Math.sin(t); const ct = Math.cos(t);
      rows[0].push(V(RX * st, y0, RZ * ct, base, 0.7));
      rows[1].push(V((RX - 0.0025) * st, tp - 0.002, (RZ - 0.0025) * ct, base, 0.98));
      rows[2].push(V((RX - 0.0048) * st, tp, (RZ - 0.0048) * ct, base, 0.95));
      rows[3].push(V((RX - 0.0072) * st, tp - 0.0015, (RZ - 0.0072) * ct, base, 0.78));
      rowsIn.push(V((RX - 0.0098) * st, y0 + 0.004, (RZ - 0.0098) * ct, base, 0.42));
    }
    for (let j = 0; j < NC; j++) { for (let r = 0; r < 3; r++) Q(rows[r][j], rows[r][j + 1], rows[r + 1][j + 1], rows[r + 1][j]); Q(rows[3][j], rows[3][j + 1], rowsIn[j + 1], rowsIn[j]); }
    for (const j of [0, NC]) { Q(rows[0][j], rows[1][j], rows[2][j], rows[3][j]); Q(rows[0][j], rows[3][j], rowsIn[j], rowsIn[j]); }
    { const pts = []; for (let j = 1; j < NC; j++) { const t = g + ((TAU - 2 * g) * j) / NC; const top = hh(t); const yy = y0 + top - 0.0058; const k = Math.min(1, (top - 0.0058) / Math.max(0.001, top - 0.002)) * 0.0025; pts.push([(RX - k + 0.0003) * Math.sin(t), yy, (RZ - k + 0.0003) * Math.cos(t), Math.sin(t), Math.cos(t)]); } strip(pts, 0.0015, base, 0.74, false); }
    { const pts = []; for (let j = 1; j < NC; j++) { const t = g + ((TAU - 2 * g) * j) / NC; pts.push([(RX + 0.0003) * Math.sin(t), y0 + 0.0075, (RZ + 0.0003) * Math.cos(t), Math.sin(t), Math.cos(t)]); } strip(pts, 0.0015, base, 0.76, false); }
    if (o.collarBtns && kind !== "cQa") {
      const t = g + 0.1;
      [0.38, 0.72].forEach((k) => { if (kind === "cBd" && k > 0.5) return; disc([(RX + 0.0003) * Math.sin(t), y0 + h * k, (RZ + 0.0003) * Math.cos(t), Math.sin(t), Math.cos(t)], 0.005, BF, 0.0012, 1); });
    }
    if (kind === "cQa") {
      // a shirt collar: the stand, then wings that fold over and lie on the shoulders, pointed at the front
      disc([0, y0 + 0.009, RZ + 0.001, 0, 1], 0.0052, BF, 0.002, 1);
      for (const S of [1, -1]) {
        const NL = 32; const inner = []; const mid = []; const outer = [];
        for (let k = 0; k <= NL; k++) {
          const u = k / NL;
          const t = S > 0 ? g + (Math.PI - g) * u : TAU - g - (Math.PI - g) * u;
          const yt = y0 + h + 0.002;
          const tip = Math.pow(Math.max(0, 1 - u / 0.3), 1.3);
          const drop = 0.04 + 0.036 * tip;
          const ob = ang(t + S * 0.3 * tip, yt - drop, 0.0034);
          const ix = (RX + 0.0016) * Math.sin(t); const iz = (RZ + 0.0016) * Math.cos(t);
          inner.push(V(ix, yt, iz, base, 0.92));
          mid.push(V(ix + (ob[0] - ix) * 0.4 + Math.sin(t) * 0.007, yt + (ob[1] - yt) * 0.4 + 0.002, iz + (ob[2] - iz) * 0.4 + Math.cos(t) * 0.007, base, 1));
          outer.push(V(ob[0], ob[1], ob[2], base, 0.86));
        }
        for (let k = 0; k < NL; k++) { Q(inner[k], inner[k + 1], mid[k + 1], mid[k]); Q(mid[k], mid[k + 1], outer[k + 1], outer[k]); }
      }
    }
  } else {
    { const pts = []; for (let j = 0; j < 72; j++) { const t = (j / 72) * TAU; pts.push([0.0905 * Math.sin(t), 1.3915, 0.0775 * Math.cos(t), Math.sin(t), Math.cos(t)]); } strip(pts, 0.006, base, 0.85, true); }
    const path = []; for (let k = 0; k <= 16; k++) { const y = 1.386 - (k / 16) * 0.22; path.push(surf(0.012, y, false, 0.008)); }
    let pr = null;
    path.forEach((p) => { const row = []; for (let j = 0; j < 10; j++) { const t = (j / 10) * TAU; row.push(V(p[0] + Math.cos(t) * 0.0035, p[1], p[2] + Math.sin(t) * 0.0035, base, 0.95)); } if (pr) for (let j = 0; j < 10; j++) Q(pr[j], pr[(j + 1) % 10], row[(j + 1) % 10], row[j]); pr = row; });
    const e = path[path.length - 1]; let pr2 = null;
    for (let k = 0; k <= 6; k++) { const y = e[1] - k * 0.012; const r = 0.004 + k * 0.0022; const row = []; for (let j = 0; j < 14; j++) { const t = (j / 14) * TAU; row.push(V(e[0] + Math.cos(t) * r, y, e[2] + 0.004 + Math.sin(t) * r, base, 0.97 - k * 0.03)); } if (pr2) for (let j = 0; j < 14; j++) Q(pr2[j], pr2[(j + 1) % 14], row[(j + 1) % 14], row[j]); pr2 = row; }
    const bc = V(e[0], e[1] - 0.074, e[2] + 0.004, base, 0.7); for (let j = 0; j < 14; j++) I.push(bc, pr2[j], pr2[(j + 1) % 14]);
  }

  // ---- normals ----
  const nV = P.length / 3;
  const nv = new Float32Array(P.length);
  for (let k = 0; k < I.length; k += 3) {
    const a = I[k] * 3; const b = I[k + 1] * 3; const c = I[k + 2] * 3;
    const ux = P[b] - P[a]; const uy = P[b + 1] - P[a + 1]; const uz = P[b + 2] - P[a + 2];
    const vx = P[c] - P[a]; const vy = P[c + 1] - P[a + 1]; const vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy; const ny = uz * vx - ux * vz; const nz = ux * vy - uy * vx;
    for (const q of [a, b, c]) { nv[q] += nx; nv[q + 1] += ny; nv[q + 2] += nz; }
  }
  for (let k = 0; k < nv.length; k += 3) { const l = Math.hypot(nv[k], nv[k + 1], nv[k + 2]) || 1; nv[k] /= l; nv[k + 1] /= l; nv[k + 2] /= l; }

  // ---- soft occlusion: the arms shade the body, the body shades the inner arms, darker where they touch ----
  const segs = [];
  for (const A of ARMS) { segs.push([A.J, A.E, A.r0 * 0.93]); segs.push([A.E, A.W, A.rw * 1.02]); }
  for (let v = 0; v < nV; v++) {
    const kd = M[v * 3 + 2]; if (!kd) continue;
    const px = P[v * 3]; const py = P[v * 3 + 1]; const pz = P[v * 3 + 2];
    const nx = nv[v * 3]; const ny = nv[v * 3 + 1]; const nz = nv[v * 3 + 2];
    let occ = 0; let touch = 0;
    if (kd === 1) {
      for (const sg of segs) {
        const A = sg[0]; const B = sg[1];
        const ax = B[0] - A[0]; const ay = B[1] - A[1]; const az = B[2] - A[2];
        let t = ((px - A[0]) * ax + (py - A[1]) * ay + (pz - A[2]) * az) / (ax * ax + ay * ay + az * az);
        t = Math.max(0, Math.min(1, t));
        const qx = A[0] + ax * t - px; const qy = A[1] + ay * t - py; const qz = A[2] + az * t - pz;
        const dd = Math.hypot(qx, qy, qz) || 1e-4; const cs = (nx * qx + ny * qy + nz * qz) / dd;
        if (cs > 0) occ += cs * Math.min(1, Math.pow((sg[2] * 1.15) / dd, 2));
        const gap = dd - sg[2];
        if (gap < 0.03 && py < 1.3) touch = Math.max(touch, 1 - Math.max(0, gap) / 0.03);
      }
    } else if (py < 1.31) {
      const L = Math.hypot(px, pz) || 1e-4;
      const b = bodyBase(Math.atan2(px, pz), Math.max(yHem, py));
      const rb = Math.hypot(b[0], b[1]);
      const cs = -(nx * px + nz * pz) / L;
      if (cs > 0) occ += cs * Math.min(1, Math.pow(rb / L, 2.4)) * 0.9;
      const gap = L - rb;
      if (gap < 0.03) touch = Math.max(touch, 1 - Math.max(0, gap) / 0.03);
    }
    M[v * 3] *= (1 - Math.min(0.62, occ * 0.75)) * (1 - 0.32 * touch * touch);
    M[v * 3 + 2] = 0;
  }
  return { p: new Float32Array(P), n: nv, c: new Float32Array(C), m: new Float32Array(M), i: new Uint16Array(I) };
}

// ---- renderer ----
const VS =
  "attribute vec3 p;attribute vec3 n;attribute vec3 c;attribute vec3 m;uniform mat3 R;uniform mat4 VP;" +
  "varying vec3 vn;varying vec3 vc;varying vec3 vw;varying vec3 vo;varying vec3 vm;" +
  "void main(){vec3 w=R*p;vw=w;vo=p;vn=R*n;vc=c;vm=m;gl_Position=VP*vec4(w,1.0);}";
const fs = (prec) =>
  "precision " + prec + " float;varying vec3 vn;varying vec3 vc;varying vec3 vw;varying vec3 vo;varying vec3 vm;" +
  "uniform vec3 eye;uniform vec4 mat;uniform float expo;uniform mat3 RF;" +
  "float h3(vec3 q){q=fract(q*0.3183099+vec3(0.71,0.113,0.419));q*=17.0;return fract(q.x*q.y*q.z*(q.x+q.y+q.z));}" +
  "float vnz(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.0-2.0*f);" +
  "return mix(mix(mix(h3(i),h3(i+vec3(1.0,0.0,0.0)),f.x),mix(h3(i+vec3(0.0,1.0,0.0)),h3(i+vec3(1.0,1.0,0.0)),f.x),f.y)," +
  "mix(mix(h3(i+vec3(0.0,0.0,1.0)),h3(i+vec3(1.0,0.0,1.0)),f.x),mix(h3(i+vec3(0.0,1.0,1.0)),h3(i+vec3(1.0,1.0,1.0)),f.x),f.y),f.z);}" +
  "void main(){vec3 N=normalize(vn);vec3 V=normalize(eye-vw);if(dot(N,V)<0.0)N=-N;" +
  "float ao=vm.x;float gs=vm.y;" +
  // soft unevenness of the cloth, in the thobe's own space so it turns with it
  "vec3 bq=vo*vec3(30.0,9.0,30.0);float b0=vnz(bq);vec3 bg=vec3(vnz(bq+vec3(0.05,0.0,0.0))-b0,vnz(bq+vec3(0.0,0.05,0.0))-b0,vnz(bq+vec3(0.0,0.0,0.05))-b0)/0.05;" +
  "bg=RF*(bg*vec3(30.0,9.0,30.0));bg-=dot(bg,N)*N;N=normalize(N-0.0032*bg*(1.0-gs));" +
  "vec3 b=vc;float nz=vnz(vo*vec3(170.0,48.0,170.0))*0.6+vnz(vo*vec3(540.0,150.0,540.0))*0.4;b*=1.0+mat.w*(nz-0.5)*(1.0-gs);" +
  // studio: a large soft key from the front left, a cooler fill from the right, a light behind for the edges
  "vec3 Lk=normalize(vec3(-0.6,0.55,0.72));vec3 Lf=normalize(vec3(0.85,0.12,0.5));vec3 Lr=normalize(vec3(0.35,0.5,-0.8));" +
  "float NV=max(dot(N,V),0.0);float wr=0.4;" +
  "float dk=max((dot(N,Lk)+wr)/(1.0+wr),0.0);float df=max((dot(N,Lf)+wr)/(1.0+wr),0.0);float dr=max(dot(N,Lr),0.0);" +
  "float sh=mix(1.0,ao,0.7);" +
  "vec3 amb=mix(vec3(0.74,0.66,0.56),vec3(1.0,0.995,0.985),0.5+0.5*N.y)*0.46;" +
  "vec3 col=b*(amb*ao+vec3(1.0,0.97,0.93)*0.98*dk*sh+vec3(0.92,0.95,1.0)*0.3*df*sh);" +
  "col+=b*vec3(1.0,0.97,0.94)*0.45*dr*pow(1.0-NV,1.5)*sh;col*=expo;" +
  // cloth sheen at grazing angles (tinted by the cloth) and a soft highlight; not scaled up for dark cloth
  "float ex=min(expo,1.0);float fr=pow(1.0-NV,3.0);col+=mix(b,vec3(1.0),0.35)*mat.z*fr*(0.4+0.6*dk)*ao*ex;" +
  "float shin=mix(mat.y,90.0,gs);float ks=mix(mat.x,0.55,gs);vec3 H=normalize(Lk+V);" +
  "col+=vec3(1.0,0.98,0.95)*ks*(shin+8.0)/25.13*pow(max(dot(N,H),0.0),shin)*sh*ex;" +
  "col=(col*(2.51*col+0.03))/(col*(2.43*col+0.59)+0.14);" +
  "gl_FragColor=vec4(pow(clamp(col,0.0,1.0),vec3(1.0/2.2)),1.0);}";
const SVS =
  "attribute vec2 q;uniform mat3 R;uniform mat4 VP;uniform vec3 S;varying vec2 vq;" +
  "void main(){vq=q;vec3 w=R*vec3(q.x*S.x,S.z,q.y*S.y);gl_Position=VP*vec4(w,1.0);}";
const SFS =
  "precision mediump float;varying vec2 vq;" +
  "void main(){float r=length(vq);float a=0.26*pow(max(0.0,1.0-r),1.7)+0.2*exp(-r*r*16.0);a=clamp(a,0.0,0.55);" +
  "gl_FragColor=vec4(vec3(0.20,0.15,0.10)*a,a);}";

// [specular, shininess, sheen, yarn contrast]
const MAT = { satin: [0.1, 24, 0.24, 0.012], poly: [0.045, 12, 0.2, 0.03], cotton: [0.022, 10, 0.22, 0.04], wool: [0.018, 8, 0.28, 0.07] };

// The tone curve used by the shader, and the exposure that makes the lit front of the thobe match the cloth's colour.
const aces = (x) => (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
const FRONT_LIGHT = 1.32;
export function exposureFor(lum: number): number {
  const target = Math.min(0.82, lum * 0.94);
  let lo = 0.05; let hi = 12;
  for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (aces(mid * FRONT_LIGHT * lum) < target) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

export class ThobeGL {
  constructor(cv: HTMLCanvasElement) {
    this.cv = cv;
    const opt = { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true };
    let gl = null;
    try { gl = cv.getContext("webgl", opt) || cv.getContext("experimental-webgl", opt); } catch (e) { gl = null; }
    if (!gl) throw new Error("no-webgl");
    this.gl = gl;
    const hp = gl.getShaderPrecisionFormat ? gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT) : null;
    const prec = hp && hp.precision > 0 ? "highp" : "mediump";
    const mk = (type, src) => {
      const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || "shader");
      return sh;
    };
    const prog = (vs, f) => {
      const pr = gl.createProgram();
      gl.attachShader(pr, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, f));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link");
      return pr;
    };
    this.pr = prog(VS, fs(prec)); this.sp = prog(SVS, SFS);
    const pr = this.pr; const sp = this.sp;
    const A = (x, k) => gl.getAttribLocation(x, k); const U = (x, k) => gl.getUniformLocation(x, k);
    this.loc = {
      p: A(pr, "p"), n: A(pr, "n"), c: A(pr, "c"), m: A(pr, "m"),
      R: U(pr, "R"), RF: U(pr, "RF"), VP: U(pr, "VP"), eye: U(pr, "eye"), mat: U(pr, "mat"), expo: U(pr, "expo"),
      q: A(sp, "q"), sR: U(sp, "R"), sVP: U(sp, "VP"), S: U(sp, "S"),
    };
    this.buf = { p: gl.createBuffer(), n: gl.createBuffer(), c: gl.createBuffer(), m: gl.createBuffer(), i: gl.createBuffer(), q: gl.createBuffer() };
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf.q);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.key = ""; this.count = 0;
  }
  setLook(o: ThobeLook) {
    const key = JSON.stringify(o);
    if (key === this.key) return;
    this.key = key;
    const m = buildThobe(o);
    const gl = this.gl; const b = this.buf;
    [["p", m.p], ["n", m.n], ["c", m.c], ["m", m.m]].forEach((x) => { gl.bindBuffer(gl.ARRAY_BUFFER, b[x[0]]); gl.bufferData(gl.ARRAY_BUFFER, x[1], gl.STATIC_DRAW); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i, gl.STATIC_DRAW);
    this.count = m.i.length;
    this.mat = MAT[o.mat] || MAT.satin;
    const l = lin(o.base || "#F3F1EB"); const lum = 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
    this.expo = exposureFor(lum);
    this.sh = [0.37 * (o.fit || 1), 0.31 * (o.fit || 1), -0.055];
  }
  draw(yaw: number) {
    const gl = this.gl; const cv = this.cv;
    if (!gl || !this.count) return;
    const L = this.loc; const b = this.buf;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const c = Math.cos(yaw); const s = Math.sin(yaw);
    const R = new Float32Array([c, 0, -s, 0, 1, 0, s, 0, c]);
    const eye = [0, 1.2, 5.2]; const tg = [0, 0.68, 0];
    const f = 1 / Math.tan((9 * Math.PI) / 180); const asp = cv.width / cv.height; const nr = 3.2; const fr = 7.5;
    const Pm = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, (2 * fr * nr) / (nr - fr), 0];
    const z = nrm([eye[0] - tg[0], eye[1] - tg[1], eye[2] - tg[2]]); const x = nrm(crs([0, 1, 0], z)); const yy = crs(z, x);
    const Vw = [x[0], yy[0], z[0], 0, x[1], yy[1], z[1], 0, x[2], yy[2], z[2], 0, -dot3(x, eye), -dot3(yy, eye), -dot3(z, eye), 1];
    const VP = new Float32Array(16);
    for (let col = 0; col < 4; col++) for (let r = 0; r < 4; r++) { let acc = 0; for (let k = 0; k < 4; k++) acc += Pm[k * 4 + r] * Vw[col * 4 + k]; VP[col * 4 + r] = acc; }
    for (let k = 0; k < 8; k++) gl.disableVertexAttribArray(k);
    // soft floor shadow
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.sp);
    gl.uniformMatrix3fv(L.sR, false, R); gl.uniformMatrix4fv(L.sVP, false, VP);
    const S = this.sh || [0.37, 0.31, -0.055];
    gl.uniform3f(L.S, S[0], S[1], S[2]);
    gl.bindBuffer(gl.ARRAY_BUFFER, b.q); gl.enableVertexAttribArray(L.q); gl.vertexAttribPointer(L.q, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(L.q);
    // the thobe
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.useProgram(this.pr);
    gl.uniformMatrix3fv(L.R, false, R); gl.uniformMatrix4fv(L.VP, false, VP); gl.uniformMatrix3fv(L.RF, false, R);
    gl.uniform3f(L.eye, eye[0], eye[1], eye[2]);
    const mt = this.mat || MAT.satin;
    gl.uniform4f(L.mat, mt[0], mt[1], mt[2], mt[3]);
    gl.uniform1f(L.expo, this.expo || 1.0);
    const attr = (buf, loc) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0); };
    attr(b.p, L.p); attr(b.n, L.n); attr(b.c, L.c); attr(b.m, L.m);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i);
    gl.drawElements(gl.TRIANGLES, this.count, gl.UNSIGNED_SHORT, 0);
  }
}
