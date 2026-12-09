/* eslint-disable */
// @ts-nocheck
"use client";
// The order steps' real-time 3D thobe: drag to turn it, chips and arrows to step round.
// The mesh and the renderer live in thobeEngine.ts; this file is the card around them.
import { Component, type ReactNode } from "react";
import { ThobeGL, type ThobeLook } from "./thobeEngine";

export type { ThobeLook };

type Labels = { canvas: string; turnLeft: string; turnRight: string; view: string; front: string; side: string; back: string; dragHint: string; noGlHint: string; noGl: string };
type Props = { look: ThobeLook; labels: Labels; rtl?: boolean; header?: ReactNode };
type State = { noGL: boolean; view: "f" | "s" | "b"; px: number };

export default class Thobe3D extends Component<Props, State> {
  state: State = { noGL: false, view: "f", px: 2 };
  get o3() { return this.props.look; }
  setCanvas = (el) => {
    if (el === this.t3cv) return;
    this.t3Stop();
    this.t3cv = el; this.t3gl = null;
    if (el) setTimeout(() => this.t3Init(), 0);
  };
  componentDidMount() {
    // Sharp on high-density phones: draw at the screen's pixel density (2x at least, for smooth edges; 3x at most).
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    const px = Math.round(Math.min(3, Math.max(2, dpr)) * 4) / 4;
    if (px !== this.state.px) this.setState({ px });
    this.t3Init();
  }
  componentDidUpdate() { if (this.t3gl) this.t3Sync(); else this.t3Init(); }
  componentWillUnmount() { this.t3Stop(); }
  turnTo = (v, a) => { if (this.t3gl) this.t3Turn(a, 700, true); else this.setState({ view: v }); };
  step = (k) => { if (this.t3gl) this.t3Turn((this.t3yaw || 0) + k * Math.PI / 4, 520); };
  render() {
    const { labels: L, header } = this.props;
    const v = this.state.view;
    const btn = { display: "flex", alignItems: "center", justifyContent: "center", width: 40, height: 36, boxSizing: "border-box", border: "1px solid var(--line)", background: "var(--juss)", color: "var(--kohl)", cursor: "pointer", padding: 0 };
    const chip = (on) => ({ display: "inline-flex", alignItems: "center", height: 36, padding: "0 13px", border: `1px solid ${on ? "var(--kohl)" : "var(--line)"}`, background: on ? "var(--kohl)" : "var(--juss)", color: on ? "var(--juss)" : "var(--kohl)", fontFamily: "var(--f-body)", fontSize: 13, cursor: "pointer" });
    const arrow = (d) => <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
    // Turning buttons keep their screen direction in both languages.
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
        {header}
        <div style={{ display: "flex", justifyContent: "center", width: "100%", marginTop: 6 }}>
          {this.state.noGL ? (
            <p className="s" style={{ padding: "120px 20px", textAlign: "center" }}>{L.noGl}</p>
          ) : (
            <div role="img" aria-label={L.canvas} onPointerDown={(e) => this.t3Down(e)} onPointerMove={(e) => this.t3Move(e)} onPointerUp={(e) => this.t3Up(e)} onPointerCancel={(e) => this.t3Up(e)} style={{ touchAction: "pan-y", cursor: "grab", userSelect: "none", WebkitUserSelect: "none", width: "100%", maxWidth: 380 }}>
              <canvas ref={this.setCanvas} width={380 * this.state.px} height={532 * this.state.px} style={{ display: "block", width: "100%", height: "auto", aspectRatio: "380 / 532" }} />
            </div>
          )}
        </div>
        <div dir="ltr" style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
          <button type="button" aria-label={L.turnLeft} onClick={() => this.step(-1)} style={btn}>{arrow("M15 5 L8 12 L15 19")}</button>
          <div role="group" aria-label={L.view} style={{ display: "flex", gap: 6 }} dir={this.props.rtl ? "rtl" : "ltr"}>
            <button type="button" aria-pressed={v === "f"} onClick={() => this.turnTo("f", 0)} style={chip(v === "f")}>{L.front}</button>
            <button type="button" aria-pressed={v === "s"} onClick={() => this.turnTo("s", Math.PI / 2)} style={chip(v === "s")}>{L.side}</button>
            <button type="button" aria-pressed={v === "b"} onClick={() => this.turnTo("b", Math.PI)} style={chip(v === "b")}>{L.back}</button>
          </div>
          <button type="button" aria-label={L.turnRight} onClick={() => this.step(1)} style={btn}>{arrow("M9 5 L16 12 L9 19")}</button>
        </div>
        <p className="s" style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 10 }}>{this.state.noGL ? L.noGlHint : L.dragHint}</p>
      </div>
    );
  }
  t3Stop() {
    if (this.t3raf) cancelAnimationFrame(this.t3raf);
    if (this.t3anim) cancelAnimationFrame(this.t3anim);
    this.t3raf = 0; this.t3anim = 0;
  }
  t3Init() {
    const cv = this.t3cv;
    if (!cv || this.t3gl || this.t3failed) return;
    try { this.t3gl = new ThobeGL(cv); } catch (e) { this.t3failed = true; this.t3gl = null; this.setState({ noGL: true }); return; }
    if (!cv._t3lost) {
      cv._t3lost = true;
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.t3Stop(); this.t3gl = null; });
      cv.addEventListener('webglcontextrestored', () => { this.t3Init(); });
    }
    const intro = this.t3yaw == null;
    if (intro) this.t3yaw = -0.9;
    this.t3Sync();
    if (intro) { if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { this.t3yaw = 0; this.t3Req(); } else this.t3Turn(0, 1400); }
  }
  t3Sync() {
    if (!this.t3gl) return;
    this.t3gl.setLook(this.o3);
    this.t3Req();
  }
  t3Req() {
    if (this.t3raf) return;
    this.t3raf = requestAnimationFrame(() => { this.t3raf = 0; this.t3Draw(); });
  }
  t3Draw() {
    if (this.t3gl && this.t3cv) this.t3gl.draw(this.t3yaw || 0);
  }
  t3View() {
    let a = (this.t3yaw || 0) % (2 * Math.PI);
    if (a > Math.PI) a -= 2 * Math.PI;
    if (a < -Math.PI) a += 2 * Math.PI;
    const v = Math.abs(a) < 0.873 ? 'f' : (Math.abs(a) > 2.27 ? 'b' : 's');
    if ((this.state || {}).view !== v) this.setState({ view: v });
  }
  t3Turn(target, dur, absolute) {
    if (!this.t3gl) return;
    let to = target;
    const from = this.t3yaw || 0;
    if (absolute) to = target + Math.round((from - target) / (2 * Math.PI)) * 2 * Math.PI;
    if (this.t3anim) cancelAnimationFrame(this.t3anim);
    const t0 = performance.now(); const d = dur || 520;
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / d);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      this.t3yaw = from + (to - from) * e;
      this.t3Draw();
      if (k < 1) this.t3anim = requestAnimationFrame(step);
      else { this.t3anim = 0; this.t3View(); }
    };
    this.t3anim = requestAnimationFrame(step);
  }
  t3Down(e) {
    if (!this.t3gl) return;
    if (this.t3anim) { cancelAnimationFrame(this.t3anim); this.t3anim = 0; }
    this.t3drag = { x: e.clientX, yaw: this.t3yaw || 0 };
    this.t3vel = 0; this.t3lt = performance.now();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    try { e.currentTarget.style.cursor = 'grabbing'; } catch (err) { /* ignore */ }
  }
  t3Move(e) {
    const dr = this.t3drag;
    if (!dr) return;
    const now = performance.now();
    const ny = dr.yaw + (e.clientX - dr.x) * 0.0105;
    const dt = Math.max(8, now - this.t3lt);
    this.t3vel = 0.6 * this.t3vel + 0.4 * (ny - (this.t3yaw || 0)) / dt;
    this.t3lt = now;
    this.t3yaw = ny;
    this.t3Req();
  }
  t3Up(e) {
    if (!this.t3drag) return;
    this.t3drag = null;
    try { e.currentTarget.style.cursor = 'grab'; } catch (err) { /* ignore */ }
    let v = performance.now() - this.t3lt > 90 ? 0 : (this.t3vel || 0);
    if (Math.abs(v) < 0.0003) { this.t3View(); return; }
    v = Math.max(-0.02, Math.min(0.02, v));
    let last = performance.now();
    const step = () => {
      const now = performance.now(); const dt = now - last; last = now;
      this.t3yaw += v * dt; v *= Math.pow(0.9945, dt);
      this.t3Draw();
      if (Math.abs(v) > 0.00004) this.t3anim = requestAnimationFrame(step);
      else { this.t3anim = 0; this.t3View(); }
    };
    this.t3anim = requestAnimationFrame(step);
  }
}
