"use client";
// The order steps' thobe preview: real photos of a tailored thobe (front, side, back), coloured in the
// chosen cloth. Drag, the arrows or the chips step round it: front, side, back, other side (the side photo
// mirrored). Replaced the drawn 3D thobe on 9 Dec 2026 at the client's request.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { shadeOf, tint, type Shade } from "./photoTint";

export const THOBE_PHOTOS = { f: "/img/thobe/front-v1.webp", s: "/img/thobe/side-v1.webp", b: "/img/thobe/back-v1.webp" } as const;
type Img = keyof typeof THOBE_PHOTOS;
const RING: { img: Img; flip: boolean }[] = [{ img: "f", flip: false }, { img: "s", flip: false }, { img: "b", flip: false }, { img: "s", flip: true }];
const CHIP_AT: Record<Img, number> = { f: 0, s: 1, b: 2 };

type Labels = { canvas: string; turnLeft: string; turnRight: string; view: string; front: string; side: string; back: string; dragHint: string };
export type PhotoLook = { base: string; mat?: string };
type Props = { look: PhotoLook; labels: Labels; rtl?: boolean; header?: ReactNode };
type Loaded = { px: Uint8ClampedArray; shade: Shade; w: number; h: number };

const STEP_PX = 56; // drag distance for one quarter turn

export default function PhotoThobe({ look, labels: L, rtl, header }: Props) {
  const [at, setAt] = useState(0);
  const [ready, setReady] = useState(false);
  const loaded = useRef<Partial<Record<Img, Loaded>>>({});
  const canvases = useRef<Partial<Record<Img, HTMLCanvasElement | null>>>({});
  const drag = useRef<{ x: number; moved: number } | null>(null);

  const paint = useCallback(() => {
    (Object.keys(THOBE_PHOTOS) as Img[]).forEach((k) => {
      const d = loaded.current[k];
      const cv = canvases.current[k];
      if (!d || !cv) return;
      if (cv.width !== d.w) { cv.width = d.w; cv.height = d.h; }
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      const out = ctx.createImageData(d.w, d.h);
      tint(d.px, d.shade, out.data, look.base, look.mat);
      ctx.putImageData(out, 0, 0);
    });
  }, [look.base, look.mat]);

  // Load the three photos once and read their pixels.
  useEffect(() => {
    let live = true;
    Promise.all(
      (Object.keys(THOBE_PHOTOS) as Img[]).map(
        (k) =>
          new Promise<void>((done) => {
            const im = new Image();
            im.decoding = "async";
            im.onload = () => {
              const c = document.createElement("canvas");
              c.width = im.naturalWidth; c.height = im.naturalHeight;
              const ctx = c.getContext("2d", { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(im, 0, 0);
                const px = ctx.getImageData(0, 0, c.width, c.height).data;
                loaded.current[k] = { px, shade: shadeOf(px), w: c.width, h: c.height };
              }
              done();
            };
            im.onerror = () => done();
            im.src = THOBE_PHOTOS[k];
          }),
      ),
    ).then(() => { if (live) setReady(true); });
    return () => { live = false; };
  }, []);

  useEffect(() => { if (ready) paint(); }, [ready, paint]);

  const go = (k: number) => setAt((a) => (a + k + 4) % 4);
  const view = RING[at];
  const chip = (on: boolean) => ({ display: "inline-flex", alignItems: "center", height: 36, padding: "0 13px", border: `1px solid ${on ? "var(--kohl)" : "var(--line)"}`, background: on ? "var(--kohl)" : "var(--juss)", color: on ? "var(--juss)" : "var(--kohl)", fontFamily: "var(--f-body)", fontSize: 13, cursor: "pointer" });
  const btn = { display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 36, boxSizing: "border-box" as const, border: "1px solid var(--line)", background: "var(--juss)", color: "var(--kohl)", cursor: "pointer", padding: 0 };
  const arrow = (d: string) => <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
      {header}
      <div
        role="img"
        aria-label={L.canvas}
        onPointerDown={(e) => { drag.current = { x: e.clientX, moved: 0 }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ } }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) >= STEP_PX) { go(dx > 0 ? 1 : -1); d.x = e.clientX; d.moved++; }
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        style={{ position: "relative", width: "100%", maxWidth: 380, aspectRatio: "380 / 532", marginTop: 6, touchAction: "pan-y", cursor: "grab", userSelect: "none", WebkitUserSelect: "none" }}
      >
        {/* Soft floor shadow under the hem. */}
        <div aria-hidden="true" style={{ position: "absolute", left: "22%", right: "22%", bottom: "5.2%", height: "3%", borderRadius: "50%", background: "radial-gradient(closest-side, rgba(60,44,28,.28), rgba(60,44,28,0))" }} />
        {(Object.keys(THOBE_PHOTOS) as Img[]).map((k) => (
          <canvas
            key={k}
            ref={(el) => { canvases.current[k] = el; }}
            data-view={k}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", opacity: ready && view.img === k ? 1 : 0, transform: view.img === k && view.flip ? "scaleX(-1)" : "none", transition: "opacity .28s ease" }}
          />
        ))}
      </div>
      <div dir="ltr" style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
        <button type="button" aria-label={L.turnLeft} onClick={() => go(-1)} style={btn}>{arrow("M15 5 L8 12 L15 19")}</button>
        <div role="group" aria-label={L.view} style={{ display: "flex", gap: 6 }} dir={rtl ? "rtl" : "ltr"}>
          {(["f", "s", "b"] as Img[]).map((k) => (
            <button key={k} type="button" aria-pressed={view.img === k} onClick={() => setAt(CHIP_AT[k])} style={chip(view.img === k)}>
              {k === "f" ? L.front : k === "s" ? L.side : L.back}
            </button>
          ))}
        </div>
        <button type="button" aria-label={L.turnRight} onClick={() => go(1)} style={btn}>{arrow("M9 5 L16 12 L9 19")}</button>
      </div>
      <p className="s" style={{ marginTop: 10 }}>{L.dragHint}</p>
    </div>
  );
}
