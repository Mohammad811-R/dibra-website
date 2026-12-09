"use client";
// The order steps' thobe preview: a smooth 360° turn made of 32 photos of one thobe (every 11.25°), coloured in
// the chosen cloth. Drag or swipe turns it with a little inertia; the arrows and chips jump round. Frame 0 is the
// front, and the frames go on toward the thobe's right side first. Replaced the three-photo viewer on 9 Dec 2026.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { shadeOf, tint, type Shade } from "./photoTint";

export const SPIN_FRAMES = 32;
export const DEFAULT_SET = "round-plain-none";
export const spinSrc = (i: number, set: string = DEFAULT_SET) =>
  `/img/spin/${set}/f${String(((i % SPIN_FRAMES) + SPIN_FRAMES) % SPIN_FRAMES).padStart(2, "0")}.webp`;
const FRONT = 0, SIDE = 8, BACK = 16; // frame numbers of the three chips (side = the thobe's right side)
const MARGIN = 0.15; // room each side of the canvas, for a wider fit
const COLLAR_BAND = 0.05; // the collar's share of the thobe's height
const COLLAR_SCALE: Record<string, number> = { round3: 0.86, round35: 1, round4: 1.14 }; // only on the round-collar photo sets
const SHORTEN = 0.032, LONG_AT = 0.62; // "just above the ankle": a band this tall comes out at this height
const PX_PER_FRAME = 9; // drag distance for one frame: a card width is about one full turn

type Labels = { canvas: string; turnLeft: string; turnRight: string; view: string; front: string; side: string; back: string; dragHint: string };
export type SpinLook = { base: string; mat?: string; fit?: number; long?: boolean; collar?: string; set?: string };
type Props = { look: SpinLook; labels: Labels; rtl?: boolean; header?: ReactNode };
type Frame = { px: Uint8ClampedArray; y: Float32Array; w: number; h: number; top: number };

const wrap = (n: number) => ((n % SPIN_FRAMES) + SPIN_FRAMES) % SPIN_FRAMES;
const sharedFrames = new Map<string, Promise<Frame | null>>(); // decoded photos, shared by every card on the page

function loadFrame(i: number, set: string): Promise<Frame | null> {
  const id = `${set}:${i}`;
  let hit = sharedFrames.get(id);
  if (!hit) {
    hit = new Promise<Frame | null>((done) => {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => {
        const c = document.createElement("canvas");
        c.width = im.naturalWidth; c.height = im.naturalHeight;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        if (!ctx) return done(null);
        ctx.drawImage(im, 0, 0);
        const px = ctx.getImageData(0, 0, c.width, c.height).data;
        let top = 0;
        search: for (let r = 0; r < c.height; r++) for (let q = 0; q < c.width; q++) if (px[((r * c.width + q) << 2) + 3] > 40) { top = r; break search; }
        done({ px, y: shadeOf(px).y, w: c.width, h: c.height, top });
      };
      im.onerror = () => done(null);
      im.src = spinSrc(i, set);
    });
    sharedFrames.set(id, hit);
  }
  return hit;
}

export default function SpinThobe({ look, labels: L, rtl, header }: Props) {
  const [view, setView] = useState(FRONT); // the frame on show, for the chips
  const [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const frames = useRef<Record<number, Frame>>({});
  const tinted = useRef<Map<number, HTMLCanvasElement>>(new Map());
  const ref0 = useRef(0.9); // the lit white of frame 0, shared so the light stays steady while turning
  const pos = useRef(FRONT); // continuous frame position
  const raf = useRef(0);
  const drag = useRef<{ x: number; pos: number; lastX: number; lastT: number; v: number } | null>(null);
  const colour = useRef({ base: look.base, mat: look.mat });
  const anim = useRef(0);
  const geo = useRef({ fit: 1, long: false, collar: "round35" });
  const set = look.set ?? DEFAULT_SET;
  const key = `${look.base}|${look.mat ?? ""}`;
  const cacheKey = useRef(key);

  const tintedFrame = useCallback((i: number): HTMLCanvasElement | null => {
    const f = frames.current[i];
    if (!f) return null;
    let c = tinted.current.get(i);
    if (!c) {
      c = document.createElement("canvas");
      c.width = f.w; c.height = f.h;
      const ctx = c.getContext("2d");
      if (!ctx) return null;
      const out = ctx.createImageData(f.w, f.h);
      tint(f.px, { y: f.y, ref: ref0.current } as Shade, out.data, colour.current.base, colour.current.mat);
      ctx.putImageData(out, 0, 0);
      tinted.current.set(i, c);
    }
    return c;
  }, []);

  const render = useCallback(() => {
    const cv = canvas.current;
    if (!cv) return;
    let i = wrap(Math.round(pos.current));
    // a frame that has not arrived yet: show the nearest one that has
    if (!frames.current[i]) {
      let best = -1;
      for (let d = 1; d < SPIN_FRAMES && best < 0; d++) {
        if (frames.current[wrap(i + d)]) best = wrap(i + d);
        else if (frames.current[wrap(i - d)]) best = wrap(i - d);
      }
      if (best < 0) return;
      i = best;
    }
    const c = tintedFrame(i);
    const ctx = cv.getContext("2d");
    if (!c || !ctx) return;
    // The cut, the width and the collar are drawn here, on the photo itself: a wider or closer fit stretches the
    // thobe sideways, "just above the ankle" takes a band out of the plain cloth low on the body (the hem keeps
    // its shape), and the collar height (3, 3.5, 4 cm, or the low Chinese band) stretches the collar band.
    const { fit, long, collar } = geo.current;
    const f = frames.current[i];
    const W = c.width, H = c.height;
    const cw = Math.round(W * (1 + 2 * MARGIN));
    if (cv.width !== cw || cv.height !== H) { cv.width = cw; cv.height = H; }
    ctx.clearRect(0, 0, cw, H);
    const sx = 1 + (fit - 1) * 0.9;
    const dw = W * sx, dx = (cw - dw) / 2;
    const seg = (sy0: number, sy1: number, dy0: number, dy1: number) => { if (sy1 > sy0 && dy1 > dy0) ctx.drawImage(c, 0, sy0, W, sy1 - sy0, dx, dy0, dw, dy1 - dy0); };
    const top = f.top, base = top + COLLAR_BAND * H;
    const cs = set.startsWith("round-") ? COLLAR_SCALE[collar] ?? 1 : 1;
    const cut = long ? SHORTEN * H : 0, yL = LONG_AT * H;
    seg(top, base, base - (base - top) * cs, base);          // the collar band
    seg(base, yL, base, yL);                                 // chest and body
    seg(yL + cut, H, yL, H - cut);                           // below the cut: skirt and hem
    setView((v) => (v === i ? v : i));
  }, [tintedFrame, set]);

  const request = useCallback(() => {
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => { raf.current = 0; render(); });
  }, [render]);

  // Load frame 0 first, then the quarter turns, then the rest, a few at a time.
  useEffect(() => {
    let live = true;
    frames.current = {};
    tinted.current.clear();
    const here = wrap(Math.round(pos.current));
    const order = [...new Set([0, here, 8, 16, 24, ...Array.from({ length: SPIN_FRAMES }, (_, i) => i)])];
    let next = 0;
    let later: () => void = () => {};
    const pump = () => {
      if (!live || next >= order.length) return;
      const i = order[next++];
      loadFrame(i, set).then((f) => {
        if (!live) return;
        if (f) {
          frames.current[i] = f;
          if (i === 0) {
            // the lit white = the brightness that 92% of the solid pixels stay under
            const hist = new Uint32Array(512); let n = 0;
            for (let p = 0; p < f.y.length; p++) if (f.px[(p << 2) + 3] > 240) { hist[Math.min(511, (f.y[p] * 511) | 0)]++; n++; }
            let seen = 0;
            for (let b = 0; b < 512; b++) { seen += hist[b]; if (seen >= n * 0.92) { ref0.current = Math.max(0.05, (b + 0.5) / 511); break; } }
            setReady(true);
          }
          request();
        }
        if (next >= 5) later(); else pump();
      });
    };
    // frame 0 and the quarter turns at once; the rest one by one while the phone is idle, so the page never stalls
    const idle = (window as unknown as { requestIdleCallback?: (f: () => void) => number }).requestIdleCallback;
    later = () => { if (!live) return; if (idle) idle(pump); else window.setTimeout(pump, 60); };
    pump();
    window.setTimeout(() => { for (let k = 0; k < 3; k++) pump(); }, 150);
    return () => { live = false; };
  }, [request, set]);

  // A new cloth: drop the coloured copies, paint the one on show, and colour the rest when the phone is idle.
  useEffect(() => {
    colour.current = { base: look.base, mat: look.mat };
    if (cacheKey.current !== key) { cacheKey.current = key; tinted.current.clear(); }
    request();
    const idle = (window as unknown as { requestIdleCallback?: (f: () => void) => number }).requestIdleCallback;
    const t = window.setTimeout(() => {
      for (let d = 1; d < SPIN_FRAMES; d++) {
        const i = wrap(Math.round(pos.current) + (d % 2 ? (d + 1) >> 1 : -(d >> 1)));
        const run = () => { if (cacheKey.current === key && !tinted.current.has(i)) tintedFrame(i); };
        if (idle) idle(run); else run();
      }
    }, 300);
    return () => window.clearTimeout(t);
  }, [key, look.base, look.mat, ready, request, tintedFrame]);

  useEffect(() => {
    geo.current = { fit: look.fit ?? 1, long: !!look.long, collar: look.collar ?? "round35" };
    request();
  }, [look.fit, look.long, look.collar, request]);

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

  const stop = () => { cancelAnimationFrame(anim.current); anim.current = 0; };
  const turnTo = (target: number, ms = 650) => {
    stop();
    const from = pos.current;
    const delta = ((target - from + SPIN_FRAMES * 1.5) % SPIN_FRAMES) - SPIN_FRAMES / 2; // the short way round
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { pos.current = from + delta; request(); return; }
    const t0 = performance.now();
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      pos.current = from + delta * e;
      render();
      anim.current = k < 1 ? requestAnimationFrame(tick) : 0;
    };
    anim.current = requestAnimationFrame(tick);
  };
  const step = (k: number) => turnTo(Math.round(pos.current) + k * 4, 520);

  useEffect(() => () => { cancelAnimationFrame(anim.current); }, []);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    stop();
    drag.current = { x: e.clientX, pos: pos.current, lastX: e.clientX, lastT: performance.now(), v: 0 };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const now = performance.now();
    pos.current = d.pos + (e.clientX - d.x) / PX_PER_FRAME;
    const dt = Math.max(8, now - d.lastT);
    d.v = 0.6 * d.v + 0.4 * ((e.clientX - d.lastX) / PX_PER_FRAME / dt);
    d.lastX = e.clientX; d.lastT = now;
    request();
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    let v = performance.now() - d.lastT > 90 ? 0 : d.v; // frames per ms
    v = Math.max(-0.05, Math.min(0.05, v));
    if (Math.abs(v) < 0.0008) return;
    let last = performance.now();
    const tick = () => {
      const now = performance.now(); const dt = now - last; last = now;
      pos.current += v * dt; v *= Math.pow(0.993, dt);
      render();
      anim.current = Math.abs(v) > 0.0005 ? requestAnimationFrame(tick) : 0;
    };
    anim.current = requestAnimationFrame(tick);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); turnTo(Math.round(pos.current) - 2, 220); }
    if (e.key === "ArrowRight") { e.preventDefault(); turnTo(Math.round(pos.current) + 2, 220); }
  };

  const near = (a: number, b: number) => { const d = Math.abs(wrap(a - b)); return Math.min(d, SPIN_FRAMES - d) <= 4; };
  const isFront = near(view, FRONT), isBack = near(view, BACK), isSide = near(view, SIDE) || near(view, SIDE + 16);
  const chip = (on: boolean) => ({ display: "inline-flex", alignItems: "center", height: 36, padding: "0 13px", border: `1px solid ${on ? "var(--kohl)" : "var(--line)"}`, background: on ? "var(--kohl)" : "var(--juss)", color: on ? "var(--juss)" : "var(--kohl)", fontFamily: "var(--f-body)", fontSize: 13, cursor: "pointer" });
  const btn = { display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 36, boxSizing: "border-box" as const, border: "1px solid var(--line)", background: "var(--juss)", color: "var(--kohl)", cursor: "pointer", padding: 0 };
  const arrow = (d: string) => <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
      {header}
      <div
        role="img"
        aria-label={L.canvas}
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        style={{ position: "relative", width: "100%", maxWidth: 380, aspectRatio: "380 / 532", marginTop: 6, touchAction: "pan-y", cursor: "grab", userSelect: "none", WebkitUserSelect: "none", outlineOffset: 2 }}
      >
        {/* Soft floor shadow under the hem. */}
        <div aria-hidden="true" style={{ position: "absolute", left: "24%", right: "24%", bottom: "2.2%", height: "3.2%", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(60,44,28,.30), rgba(60,44,28,0))" }} />
        {/* The plain front photo shows at once (fast first paint); the coloured canvas fades in over it. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={spinSrc(0, set)} alt="" aria-hidden="true" fetchPriority="high" decoding="async" draggable={false} style={{ position: "absolute", inset: "2% 0 5% 0", width: "100%", height: "93%", objectFit: "contain", opacity: ready ? 0 : 1, transition: "opacity .25s ease", pointerEvents: "none" }} />
        <canvas ref={canvas} style={{ position: "absolute", top: "2%", left: "-15%", width: "130%", height: "93%", objectFit: "contain", opacity: ready ? 1 : 0, transition: "opacity .25s ease" }} />
      </div>
      <div dir="ltr" style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
        <button type="button" aria-label={L.turnLeft} onClick={() => step(-1)} style={btn}>{arrow("M15 5 L8 12 L15 19")}</button>
        <div role="group" aria-label={L.view} style={{ display: "flex", gap: 6 }} dir={rtl ? "rtl" : "ltr"}>
          <button type="button" aria-pressed={isFront} onClick={() => turnTo(FRONT)} style={chip(isFront)}>{L.front}</button>
          <button type="button" aria-pressed={isSide} onClick={() => turnTo(near(view, SIDE + 16) ? SIDE + 16 : SIDE)} style={chip(isSide)}>{L.side}</button>
          <button type="button" aria-pressed={isBack} onClick={() => turnTo(BACK)} style={chip(isBack)}>{L.back}</button>
        </div>
        <button type="button" aria-label={L.turnRight} onClick={() => step(1)} style={btn}>{arrow("M9 5 L16 12 L9 19")}</button>
      </div>
      <p className="s" style={{ marginTop: 10 }}>{L.dragHint}</p>
    </div>
  );
}
