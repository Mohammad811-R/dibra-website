// @ts-nocheck
/* eslint-disable */
"use client";
// Real-time WebGL thobe, ported from the approved order boards (31-33 / 45-47).
// The geometry and shading code below is kept as on the boards so the site and the canvas match.
import { Component, type ReactNode } from "react";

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

type Labels = { canvas: string; turnLeft: string; turnRight: string; view: string; front: string; side: string; back: string; dragHint: string; noGlHint: string; noGl: string };
type Props = { look: ThobeLook; labels: Labels; rtl?: boolean; header?: ReactNode };
type State = { noGL: boolean; view: "f" | "s" | "b" };

const BUTTON_FILL = ["#F4F0E6", "#5A4030", "#A9A6A0"];

export default class Thobe3D extends Component<Props, State> {
  state: State = { noGL: false, view: "f" };
  get o3() {
    const l = this.props.look;
    return Object.assign({}, l, { bfill: BUTTON_FILL[l.btn || 0] });
  }
  setCanvas = (el) => {
    if (el === this.t3cv) return;
    this.t3Stop();
    this.t3cv = el; this.t3gl = null; this.t3key = "";
    if (el) setTimeout(() => this.t3Init(), 0);
  };
  componentDidMount() { this.t3Init(); }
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
              <canvas ref={this.setCanvas} width={760} height={1064} style={{ display: "block", width: "100%", height: "auto", aspectRatio: "380 / 532" }} />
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
    let gl = null;
    try {
      const opt = { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true };
      gl = cv.getContext('webgl', opt) || cv.getContext('experimental-webgl', opt);
    } catch (e) { gl = null; }
    const fail = () => { this.t3failed = true; this.t3gl = null; this.setState({ noGL: true }); };
    if (!gl) { fail(); return; }
    if (!cv._t3lost) {
      cv._t3lost = true;
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.t3Stop(); this.t3gl = null; });
      cv.addEventListener('webglcontextrestored', () => { this.t3key = ''; this.t3Init(); });
    }
    const hp = gl.getShaderPrecisionFormat ? gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT) : null;
    const PREC = hp && hp.precision > 0 ? 'highp' : 'mediump';
    const VS = 'attribute vec3 p;attribute vec3 n;attribute vec3 c;attribute vec3 m;uniform mat3 R;uniform mat4 VP;' +
      'varying vec3 vn;varying vec3 vc;varying vec3 vw;varying vec3 vo;varying vec3 vm;' +
      'void main(){vec3 w=R*p;vw=w;vo=p;vn=R*n;vc=c;vm=m;gl_Position=VP*vec4(w,1.0);}';
    const FS = 'precision ' + PREC + ' float;varying vec3 vn;varying vec3 vc;varying vec3 vw;varying vec3 vo;varying vec3 vm;' +
      'uniform vec3 eye;uniform vec4 mat;uniform float expo;uniform mat3 RF;' +
      'float h3(vec3 q){q=fract(q*0.3183099+vec3(0.71,0.113,0.419));q*=17.0;return fract(q.x*q.y*q.z*(q.x+q.y+q.z));}' +
      'float vnz(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.0-2.0*f);' +
      'return mix(mix(mix(h3(i),h3(i+vec3(1.0,0.0,0.0)),f.x),mix(h3(i+vec3(0.0,1.0,0.0)),h3(i+vec3(1.0,1.0,0.0)),f.x),f.y),' +
      'mix(mix(h3(i+vec3(0.0,0.0,1.0)),h3(i+vec3(1.0,0.0,1.0)),f.x),mix(h3(i+vec3(0.0,1.0,1.0)),h3(i+vec3(1.0,1.0,1.0)),f.x),f.y),f.z);}' +
      'void main(){vec3 N=normalize(vn);vec3 V=normalize(eye-vw);if(dot(N,V)<0.0)N=-N;' +
      'vec3 bq=vo*vec3(26.0,8.5,26.0);float b0=vnz(bq);vec3 bg=vec3(vnz(bq+vec3(0.06,0.0,0.0))-b0,vnz(bq+vec3(0.0,0.06,0.0))-b0,vnz(bq+vec3(0.0,0.0,0.06))-b0)/0.06;' +
      'bg=RF*(bg*vec3(26.0,8.5,26.0));bg-=dot(bg,N)*N;N=normalize(N-0.0042*bg*(1.0-vm.y));' +
      'float ao=vm.x;float gs=vm.y;vec3 b=vc;' +
      'float nz=vnz(vo*vec3(160.0,46.0,160.0))*0.6+vnz(vo*vec3(520.0,150.0,520.0))*0.4;b*=1.0+mat.w*(nz-0.5)*(1.0-gs);' +
      'vec3 L1=normalize(vec3(-0.72,0.55,0.6));vec3 L2=normalize(vec3(0.85,0.18,0.42));vec3 L3=normalize(vec3(0.35,0.55,-0.95));' +
      'float d1=max((dot(N,L1)+0.15)/1.15,0.0);float d2=max((dot(N,L2)+0.2)/1.2,0.0);float d3=max(dot(N,L3),0.0);' +
      'float NV=max(dot(N,V),0.0);float sh=mix(1.0,ao,0.75);' +
      'vec3 amb=mix(vec3(0.50,0.44,0.36),vec3(1.0,0.985,0.96),0.5+0.5*N.y)*0.34;' +
      'vec3 col=b*(amb*ao+vec3(1.0,0.965,0.91)*1.18*d1*sh+vec3(0.88,0.92,1.0)*0.3*d2*sh);' +
      'col+=b*vec3(1.0,0.96,0.9)*0.65*d3*pow(1.0-NV,1.5)*sh;' +
      'float shin=mix(mat.y,90.0,gs);float ks=mix(mat.x,0.55,gs);' +
      'vec3 H=normalize(L1+V);vec3 H2=normalize(L2+V);' +
      'col+=vec3(1.0,0.98,0.95)*ks*(shin+8.0)/25.13*(pow(max(dot(N,H),0.0),shin)+0.35*pow(max(dot(N,H2),0.0),shin))*sh;' +
      'col+=b*mat.z*pow(1.0-NV,4.0)*ao;col*=expo;' +
      'col=(col*(2.51*col+0.03))/(col*(2.43*col+0.59)+0.14);' +
      'gl_FragColor=vec4(pow(clamp(col,0.0,1.0),vec3(1.0/2.2)),1.0);}';
    const SVS = 'attribute vec2 q;uniform mat3 R;uniform mat4 VP;uniform vec3 S;varying vec2 vq;' +
      'void main(){vq=q;vec3 w=R*vec3(q.x*S.x,S.z,q.y*S.y);gl_Position=VP*vec4(w,1.0);}';
    const SFS = 'precision mediump float;varying vec2 vq;' +
      'void main(){float r=length(vq);float a=0.26*pow(max(0.0,1.0-r),1.7)+0.2*exp(-r*r*16.0);a=clamp(a,0.0,0.55);' +
      'gl_FragColor=vec4(vec3(0.20,0.15,0.10)*a,a);}';
    const mk = (type, src) => {
      const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    };
    const prog = (vs, fs) => {
      const pr = gl.createProgram();
      gl.attachShader(pr, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
      return pr;
    };
    try { this.t3pr = prog(VS, FS); this.t3sp = prog(SVS, SFS); } catch (e) { fail(); return; }
    this.t3gl = gl;
    const pr = this.t3pr; const sp = this.t3sp;
    const A = (x, k) => gl.getAttribLocation(x, k); const U = (x, k) => gl.getUniformLocation(x, k);
    this.t3loc = {
      p: A(pr, 'p'), n: A(pr, 'n'), c: A(pr, 'c'), m: A(pr, 'm'),
      R: U(pr, 'R'), RF: U(pr, 'RF'), VP: U(pr, 'VP'), eye: U(pr, 'eye'), mat: U(pr, 'mat'), expo: U(pr, 'expo'),
      q: A(sp, 'q'), sR: U(sp, 'R'), sVP: U(sp, 'VP'), S: U(sp, 'S'),
    };
    this.t3buf = { p: gl.createBuffer(), n: gl.createBuffer(), c: gl.createBuffer(), m: gl.createBuffer(), i: gl.createBuffer(), q: gl.createBuffer() };
    gl.bindBuffer(gl.ARRAY_BUFFER, this.t3buf.q);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const intro = this.t3yaw == null;
    if (intro) this.t3yaw = -0.9;
    this.t3key = '';
    this.t3Sync();
    if (intro) { if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { this.t3yaw = 0; this.t3Req(); } else this.t3Turn(0, 1400); }
  }
  t3Sync() {
    const o = this.o3 || {};
    const key = JSON.stringify(o);
    if (key !== this.t3key) {
      this.t3key = key;
      const m = this.t3Build(o);
      const gl = this.t3gl; const b = this.t3buf;
      [['p', m.p], ['n', m.n], ['c', m.c], ['m', m.m]].forEach((x) => { gl.bindBuffer(gl.ARRAY_BUFFER, b[x[0]]); gl.bufferData(gl.ARRAY_BUFFER, x[1], gl.STATIC_DRAW); });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i, gl.STATIC_DRAW);
      this.t3count = m.i.length;
      const MAT = { satin: [0.11, 22, 0.22, 0.012], poly: [0.045, 11, 0.2, 0.03], cotton: [0.025, 10, 0.22, 0.04], wool: [0.02, 8, 0.28, 0.07] };
      this.t3mat = MAT[o.mat] || MAT.satin;
      { const h = o.base || '#F3F1EB'; const l = [1, 3, 5].map((k) => Math.pow(parseInt(h.slice(k, k + 2), 16) / 255, 2.2)); const lum = 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; this.t3expo = lum > 0.45 ? 0.84 : (lum > 0.2 ? 0.92 : 1.0); }
      this.t3sh = [0.37 * (o.fit || 1), 0.31 * (o.fit || 1), -0.055];
    }
    this.t3Req();
  }
  t3Req() {
    if (this.t3raf) return;
    this.t3raf = requestAnimationFrame(() => { this.t3raf = 0; this.t3Draw(); });
  }
  t3Draw() {
    const gl = this.t3gl; const cv = this.t3cv;
    if (!gl || !cv || !this.t3count) return;
    const L = this.t3loc; const b = this.t3buf;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const y = this.t3yaw || 0; const c = Math.cos(y); const s = Math.sin(y);
    const R = new Float32Array([c, 0, -s, 0, 1, 0, s, 0, c]);
    const eye = [0, 1.02, 5.2]; const tg = [0, 0.66, 0];
    const f = 1 / Math.tan(9 * Math.PI / 180); const asp = cv.width / cv.height; const nr = 3.2; const fr = 7.5;
    const P = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (fr + nr) / (nr - fr), -1, 0, 0, 2 * fr * nr / (nr - fr), 0];
    const sub = (a, bb) => [a[0] - bb[0], a[1] - bb[1], a[2] - bb[2]];
    const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const crs = (a, bb) => [a[1] * bb[2] - a[2] * bb[1], a[2] * bb[0] - a[0] * bb[2], a[0] * bb[1] - a[1] * bb[0]];
    const dot = (a, bb) => a[0] * bb[0] + a[1] * bb[1] + a[2] * bb[2];
    const z = nrm(sub(eye, tg)); const x = nrm(crs([0, 1, 0], z)); const yy = crs(z, x);
    const Vw = [x[0], yy[0], z[0], 0, x[1], yy[1], z[1], 0, x[2], yy[2], z[2], 0, -dot(x, eye), -dot(yy, eye), -dot(z, eye), 1];
    const VP = new Float32Array(16);
    for (let col = 0; col < 4; col++) {
      for (let r = 0; r < 4; r++) {
        let acc = 0; for (let k = 0; k < 4; k++) acc += P[k * 4 + r] * Vw[col * 4 + k];
        VP[col * 4 + r] = acc;
      }
    }
    for (let k = 0; k < 8; k++) gl.disableVertexAttribArray(k);
    // soft floor shadow
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.t3sp);
    gl.uniformMatrix3fv(L.sR, false, R); gl.uniformMatrix4fv(L.sVP, false, VP);
    const S = this.t3sh || [0.37, 0.31, -0.055];
    gl.uniform3f(L.S, S[0], S[1], S[2]);
    gl.bindBuffer(gl.ARRAY_BUFFER, b.q); gl.enableVertexAttribArray(L.q); gl.vertexAttribPointer(L.q, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(L.q);
    // the thobe
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.useProgram(this.t3pr);
    gl.uniformMatrix3fv(L.R, false, R); gl.uniformMatrix4fv(L.VP, false, VP); gl.uniformMatrix3fv(L.RF, false, R);
    gl.uniform3f(L.eye, eye[0], eye[1], eye[2]);
    const mt = this.t3mat || [0.1, 22, 0.2, 0.012];
    gl.uniform4f(L.mat, mt[0], mt[1], mt[2], mt[3]);
    gl.uniform1f(L.expo, this.t3expo || 1.0);
    const attr = (buf, loc) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0); };
    attr(b.p, L.p); attr(b.n, L.n); attr(b.c, L.c); attr(b.m, L.m);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.i);
    gl.drawElements(gl.TRIANGLES, this.t3count, gl.UNSIGNED_SHORT, 0);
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
  t3Build(o) {
    const P = []; const C = []; const M = []; const I = [];
    const TAU = Math.PI * 2;
    const lin = (h) => [1, 3, 5].map((k) => Math.pow(parseInt(h.slice(k, k + 2), 16) / 255, 2.2));
    const base = lin(o.base || '#F3F1EB');
    const BF = lin(o.bfill || '#F4F0E6');
    let KIND = 1;
    const V = (x, y, z, col, ao, gs) => {
      const cc = col || base;
      P.push(x, y, z); C.push(cc[0], cc[1], cc[2]); M.push(ao == null ? 1 : ao, gs || 0, KIND);
      return P.length / 3 - 1;
    };
    const Q = (a, b, c, d) => { I.push(a, b, c, a, c, d); };
    const fit = o.fit || 1;
    const yHem = o.len === 1 ? 0.075 : 0.0;
    // ---- body: a ghost-mannequin torso, hanging folds from the waist down ----
    const prof = [[0.0, 0.262, 0.198], [0.25, 0.25, 0.189], [0.5, 0.236, 0.178], [0.75, 0.22, 0.166], [0.95, 0.206, 0.156],
      [1.08, 0.199, 0.151], [1.18, 0.198, 0.15], [1.25, 0.2, 0.146], [1.3, 0.2, 0.133], [1.335, 0.194, 0.116], [1.36, 0.177, 0.1],
      [1.377, 0.142, 0.084], [1.388, 0.106, 0.071], [1.395, 0.076, 0.064]];
    const at = (y) => {
      let i = 0;
      while (i < prof.length - 2 && prof[i + 1][0] < y) i++;
      const a = prof[i]; const b = prof[i + 1];
      const t = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0])));
      const rx = a[1] + (b[1] - a[1]) * t; const rz = a[2] + (b[2] - a[2]) * t;
      const k = y < 1.25 ? fit : 1 + (fit - 1) * Math.max(0, (1.36 - y) / 0.11);
      return [rx * k, rz * (1 + (k - 1) * 0.6)];
    };
    const FA = 0.021;
    const famp = (y) => { const u = Math.min(1, Math.max(0, (1.12 - y) / 1.02)); return FA * u * u * (3 - 2 * u); };
    const fw = (t) => 0.56 + 0.22 * (1 - Math.cos(t));
    const ff = (t, y) => 0.42 * Math.sin(5 * t + 0.6 + 1.2 * y) + 0.36 * Math.sin(8 * t + 2.3 - 0.9 * y) + 0.24 * Math.sin(13 * t + 4.1 + 1.9 * y) + 0.1 * Math.sin(2 * t + 1 + 0.5 * y);
    const bp = (t, y) => {
      const r = at(y); const st = Math.sin(t); const ct = Math.cos(t);
      let nx = st / r[0]; let nz = ct / r[1]; const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl;
      const f0 = ff(t, y); const f = f0 - 0.3 * f0 * f0 + 0.15; const a = famp(y) * fw(t) * f;
      const hw = Math.max(0, 1 - (y - yHem) / 0.05);
      return [r[0] * st + nx * a, y + hw * 0.0035 * f, r[1] * ct + nz * a, a / FA];
    };
    const ys = [];
    for (let y = yHem; y < 1.248; y += 0.02) ys.push(y);
    [1.25, 1.27, 1.29, 1.31, 1.325, 1.34, 1.352, 1.362, 1.37, 1.377, 1.383, 1.388, 1.392, 1.395].forEach((y) => ys.push(y));
    const NB = 144;
    let prev = null; let hemRow = null;
    ys.forEach((y) => {
      const row = [];
      for (let j = 0; j < NB; j++) {
        const q = bp(j / NB * TAU, y);
        const ao = (1 - 0.55 * Math.max(0, -q[3])) * (1 - 0.22 * Math.exp(-Math.pow((1.386 - y) / 0.012, 2)));
        row.push(V(q[0], q[1], q[2], base, ao));
      }
      if (prev) for (let j = 0; j < NB; j++) Q(prev[j], prev[(j + 1) % NB], row[(j + 1) % NB], row[j]);
      else hemRow = row;
      prev = row;
    });
    // surface helpers
    const ang = (t, y, off) => {
      const p0 = bp(t, y); const p1 = bp(t + 0.002, y); const p2 = bp(t, y + 0.002);
      const a = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]; const c = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
      let n = [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
      const l = Math.hypot(n[0], n[1], n[2]) || 1; n = n.map((v) => v / l);
      if (n[0] * p0[0] + n[2] * p0[2] < 0) n = n.map((v) => -v);
      const h = Math.hypot(n[0], n[2]) || 1;
      return [p0[0] + n[0] * off, p0[1] + n[1] * off, p0[2] + n[2] * off, n[0] / h, n[2] / h];
    };
    const surf = (x, y, back, off) => {
      const r = at(y); const xx = Math.max(-r[0] * 0.995, Math.min(r[0] * 0.995, x));
      let zz = r[1] * Math.sqrt(Math.max(0, 1 - (xx * xx) / (r[0] * r[0])));
      if (back) zz = -zz;
      let nx = xx / (r[0] * r[0]); let nz = zz / (r[1] * r[1]); const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
      return [xx + nx * off, y, zz + nz * off, nx, nz];
    };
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
      for (let k = 0; k < 16; k++) { const t = k / 16 * TAU; ring.push(V(cx + ux * Math.cos(t) * r, p[1] + Math.sin(t) * r, cz + uz * Math.cos(t) * r, col, 0.8, gs)); }
      for (let k = 0; k < 16; k++) I.push(ctr, ring[k], ring[(k + 1) % 16]);
    };
    const line = (x0, y0, x1, y1, w, ao, back, off, steps) => {
      const pts = []; const n = steps || 12;
      for (let k = 0; k <= n; k++) pts.push(surf(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, back, off));
      strip(pts, w, base, ao, false);
    };
    // hem: stitch line and the turned edge
    { const pts = []; for (let j = 0; j < 144; j++) pts.push(ang(j / 144 * TAU, yHem + 0.026, 0.0011)); strip(pts, 0.0024, base, 0.74, true); }
    KIND = 0;
    {
      const inner = [];
      for (let j = 0; j < NB; j++) {
        const q = bp(j / NB * TAU, yHem); const r = Math.hypot(q[0], q[2]) || 1;
        inner.push(V(q[0] - q[0] / r * 0.0045, q[1] + 0.003, q[2] - q[2] / r * 0.0045, base, 0.55));
      }
      for (let j = 0; j < NB; j++) Q(hemRow[j], hemRow[(j + 1) % NB], inner[(j + 1) % NB], inner[j]);
      const ctr = V(0, 1.383, 0, base, 0.2); const ring = [];
      for (let j = 0; j < 48; j++) { const t = j / 48 * TAU; ring.push(V(0.073 * Math.sin(t), 1.388, 0.062 * Math.cos(t), base, 0.3)); }
      for (let j = 0; j < 48; j++) I.push(ctr, ring[j], ring[(j + 1) % 48]);
    }
    KIND = 1;
    // seams: back yoke, shoulders, sides
    { const pts = []; for (let j = 0; j <= 48; j++) pts.push(ang(Math.PI * 0.6 + j / 48 * Math.PI * 0.8, 1.262, 0.0011)); strip(pts, 0.0026, base, 0.74, false); }
    for (const sd of [1, -1]) {
      const sh = []; [1.393, 1.39, 1.385, 1.378, 1.37, 1.36, 1.35, 1.34, 1.33, 1.318].forEach((y) => sh.push(ang(sd * (Math.PI / 2 + 0.16), y, 0.0011)));
      strip(sh, 0.0024, base, 0.76, false);
      const sd2 = []; for (let k = 0; k <= 40; k++) { const y = 1.1 - k / 40 * (1.1 - yHem - 0.03); sd2.push(ang(sd * Math.PI / 2, y, 0.001)); }
      strip(sd2, 0.0022, base, 0.78, false);
    }
    // front: placket band, buttons or zip
    if (o.front === 2) {
      line(0, 1.386, 0, 1.06, 0.0042, 0.5, false, 0.0014, 18);
      KIND = 0;
      const zp = surf(0, 1.372, false, 0.003);
      disc(zp, 0.0052, lin('#B9B6AE'), 0.001, 1);
      const zt = surf(0, 1.36, false, 0.0032);
      strip([surf(0, 1.369, false, 0.0034), zt], 0.0042, lin('#B9B6AE'), 0.95, false);
      KIND = 1;
    } else {
      const band = []; for (let k = 0; k <= 18; k++) band.push(surf(0, 1.386 - k / 18 * (1.386 - 1.072), false, 0.0021));
      strip(band, 0.032, base, 1, false);
      line(-0.0155, 1.386, -0.0155, 1.072, 0.0022, 0.62, false, 0.0026, 18);
      line(0.0155, 1.386, 0.0155, 1.072, 0.0022, 0.62, false, 0.0026, 18);
      line(-0.0155, 1.072, 0, 1.058, 0.0022, 0.7, false, 0.0026, 3);
      line(0, 1.058, 0.0155, 1.072, 0.0022, 0.7, false, 0.0026, 3);
      if (o.front === 1) { KIND = 0; [1.345, 1.275, 1.205, 1.135].forEach((y) => disc(surf(0, y, false, 0.0024), 0.0068, BF, 0.0018, 1)); KIND = 1; }
    }
    // chest pocket on the wearer's left
    if (o.pocket === 1 || o.pocket === 2) {
      const x0 = 0.07; const x1 = 0.146; const yT = 1.206; const yB = 1.126;
      const per = [];
      const add = (x, yy) => per.push([x, yy]);
      for (let k = 0; k <= 8; k++) add(x0 + (x1 - x0) * k / 8, yT);
      if (o.pocket === 1) {
        for (let k = 1; k <= 8; k++) add(x1, yT - (yT - yB) * k / 8);
        for (let k = 1; k <= 8; k++) add(x1 - (x1 - x0) * k / 8, yB);
        for (let k = 1; k < 8; k++) add(x0, yB + (yT - yB) * k / 8);
      } else {
        const yS = yB + 0.016; const xm = (x0 + x1) / 2;
        for (let k = 1; k <= 6; k++) add(x1, yT - (yT - yS) * k / 6);
        for (let k = 1; k <= 4; k++) add(x1 - (x1 - xm) * k / 4, yS - (yS - yB + 0.004) * k / 4);
        for (let k = 1; k <= 4; k++) add(xm - (xm - x0) * k / 4, yB - 0.004 + (yS - yB + 0.004) * k / 4);
        for (let k = 1; k < 6; k++) add(x0, yS + (yT - yS) * k / 6);
      }
      const cx = (x0 + x1) / 2; const cy = (yT + yB) / 2;
      const cp = surf(cx, cy, false, 0.0026); const ctr = V(cp[0], cp[1], cp[2], base, 1);
      const ring = per.map((q) => { const s2 = surf(q[0], q[1], false, 0.0026); return V(s2[0], s2[1], s2[2], base, 0.96); });
      for (let k = 0; k < ring.length; k++) I.push(ctr, ring[(k + 1) % ring.length], ring[k]);
      strip(per.map((q) => surf(q[0], q[1], false, 0.0031)), 0.0026, base, 0.7, true);
      line(x0, yT - 0.012, x1, yT - 0.012, 0.0022, 0.8, false, 0.0031, 8);
    } else if (o.pocket === 3) {
      line(0.072, 1.2, 0.144, 1.2, 0.0032, 0.45, false, 0.0014, 8);
    }
    if (o.side === 1) {
      for (const sd of [1, -1]) { const pts = []; for (let k = 0; k <= 10; k++) pts.push(ang(sd * (Math.PI / 2 - 0.2), 0.93 - k * 0.015, 0.0014)); strip(pts, 0.0042, base, 0.42, false); }
    }
    // ---- sleeves: set-in at the shoulder, hanging with soft wrinkles ----
    const ARMS = [];
    const sleeve = (S) => {
      KIND = 2;
      const top = [S * 0.186, 1.266, 0.004]; const end = [S * (0.186 + 0.09 * (1 + (fit - 1) * 1.6)), 0.74, 0.046];
      ARMS.push([top, end]);
      let d = [end[0] - top[0], end[1] - top[1], end[2] - top[2]]; const Lg = Math.hypot(d[0], d[1], d[2]); d = d.map((v) => v / Lg);
      let a = [d[1], -d[0], 0]; const al = Math.hypot(a[0], a[1], a[2]); a = a.map((v) => v / al);
      const bb = [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]];
      const thIn = S > 0 ? 0 : Math.PI;
      const r0 = 0.068 * (1 + (fit - 1) * 0.7); const rw = 0.045 * (1 + (fit - 1) * 0.5); const NS = 40; const cap = r0 * 0.75;
      const cuffLen = o.cuff === 2 ? 0.09 : 0.06;
      const ss = [-cap, -cap * 0.985, -cap * 0.94, -cap * 0.86, -cap * 0.74, -cap * 0.58, -cap * 0.4, -cap * 0.2, 0];
      for (let k = 1; k <= 34; k++) ss.push((Lg - cuffLen) * k / 34);
      ss.push(Lg - cuffLen + 0.003, Lg - cuffLen + 0.006);
      if (o.cuff === 2) ss.push(Lg - 0.047, Lg - 0.044, Lg - 0.041);
      ss.push(Lg - 0.02, Lg - 0.004, Lg);
      ss.sort((p, q) => p - q);
      const wr = (s, th) => {
        if (s < 0 || s > Lg - cuffLen) return 0;
        const u = s / Lg;
        const wl = Math.sin(3 * th + 1.3 + 2.6 * u) * 0.022 * Math.min(1, u / 0.2);
        const el = Math.exp(-Math.pow((u - 0.52) / 0.09, 2)) * Math.sin(u * 82 + th * 0.8) * 0.03 * (0.55 + 0.45 * Math.cos(th - thIn));
        const bu = Math.exp(-Math.pow((u - 0.84) / 0.05, 2)) * Math.sin(u * 120 + th * 0.5) * 0.022;
        return wl + el + bu;
      };
      const rad = (s) => {
        if (s < 0) return r0 * Math.sqrt(Math.max(0, 1 - (s / cap) * (s / cap)));
        const u = Math.min(1, s / Lg);
        let r = r0 - (r0 - rw) * Math.pow(u, 0.85) + 0.003 * Math.sin(u * Math.PI);
        if (s > Lg - cuffLen) r += 0.0032;
        return r;
      };
      const aoS = (s) => {
        if (s > Lg - cuffLen - 0.001 && s < Lg - cuffLen + 0.007) return 0.7;
        if (o.cuff === 2 && s > Lg - 0.048 && s < Lg - 0.04) return 0.7;
        if (s > Lg - 0.002) return 0.85;
        return 1;
      };
      const ctrAt = (s) => [top[0] + d[0] * s, top[1] + d[1] * s, top[2] + d[2] * s + 0.012 * Math.sin(Math.max(0, s) / Lg * Math.PI)];
      let pr = null; let pole = null;
      ss.forEach((s, idx) => {
        const cxy = ctrAt(s); const r = rad(s);
        if (idx === 0) { pole = V(cxy[0], cxy[1], cxy[2], base, 1); return; }
        const row = [];
        for (let j = 0; j < NS; j++) {
          const t = j / NS * TAU; const ca = Math.cos(t); const sa = Math.sin(t);
          const w = wr(s, t); const rr = r * (1 + w);
          row.push(V(cxy[0] + (a[0] * ca + bb[0] * sa) * rr, cxy[1] + (a[1] * ca + bb[1] * sa) * rr, cxy[2] + (a[2] * ca + bb[2] * sa) * rr, base,
            aoS(s) * (1 - 0.35 * Math.max(0, -w) / 0.04)));
        }
        if (!pr) for (let j = 0; j < NS; j++) I.push(pole, row[(j + 1) % NS], row[j]);
        else for (let j = 0; j < NS; j++) Q(pr[j], pr[(j + 1) % NS], row[(j + 1) % NS], row[j]);
        pr = row;
      });
      KIND = 0;
      // the opening: a short dark tube going in, then a cap
      const sIn = Lg - 0.03; const ci = ctrAt(sIn); const ri = rad(Lg) - 0.004; const inner = [];
      for (let j = 0; j < NS; j++) { const t = j / NS * TAU; inner.push(V(ci[0] + (a[0] * Math.cos(t) + bb[0] * Math.sin(t)) * ri, ci[1] + (a[1] * Math.cos(t) + bb[1] * Math.sin(t)) * ri, ci[2] + (a[2] * Math.cos(t) + bb[2] * Math.sin(t)) * ri, base, 0.25)); }
      for (let j = 0; j < NS; j++) Q(pr[j], pr[(j + 1) % NS], inner[(j + 1) % NS], inner[j]);
      const ctr = V(ci[0], ci[1], ci[2], base, 0.15);
      for (let j = 0; j < NS; j++) I.push(ctr, inner[j], inner[(j + 1) % NS]);
      if (o.cuff === 1) {
        const s = Lg - cuffLen / 2; const cxy = ctrAt(s);
        let dir = [S * 0.35, 0, 0.94]; const dd = dir[0] * d[0] + dir[1] * d[1] + dir[2] * d[2];
        dir = [dir[0] - d[0] * dd, dir[1] - d[1] * dd, dir[2] - d[2] * dd]; const dl = Math.hypot(dir[0], dir[1], dir[2]) || 1; dir = dir.map((v) => v / dl);
        const r = rad(s) + 0.002; const hl = Math.hypot(dir[0], dir[2]) || 1;
        disc([cxy[0] + dir[0] * r, cxy[1] + dir[1] * r, cxy[2] + dir[2] * r, dir[0] / hl, dir[2] / hl], 0.0078, lin('#C9C6BF'), 0.0025, 1);
      }
    };
    sleeve(1); sleeve(-1);
    // ---- collar ----
    KIND = 0;
    const kind = o.collar || 'cR35';
    const H = { cR3: 0.03, cR35: 0.035, cR4: 0.04, cSq: 0.035, cBd: 0.018, cQa: 0.018 };
    if (kind !== 'cEm') {
      const h = H[kind] || 0.035; const y0 = 1.384; const g = 0.06; const NC = 64;
      const square = kind === 'cSq';
      const hh = (t) => {
        if (square) return h;
        const dd = Math.min(t - g, TAU - g - t);
        const w = kind === 'cBd' || kind === 'cQa' ? 0.2 : 0.34;
        return h * (1 - 0.55 * Math.pow(Math.max(0, 1 - dd / w), 2));
      };
      const rows = [[], [], []]; const rowsIn = [];
      for (let j = 0; j <= NC; j++) {
        const t = g + (TAU - 2 * g) * j / NC; const tp = y0 + hh(t);
        rows[0].push(V(0.081 * Math.sin(t), y0, 0.071 * Math.cos(t), base, 0.82));
        rows[1].push(V(0.077 * Math.sin(t), tp, 0.067 * Math.cos(t), base, 0.98));
        rows[2].push(V(0.0745 * Math.sin(t), tp - 0.001, 0.0645 * Math.cos(t), base, 0.8));
        rowsIn.push(V(0.0715 * Math.sin(t), y0 + 0.003, 0.0615 * Math.cos(t), base, 0.45));
      }
      for (let j = 0; j < NC; j++) { Q(rows[0][j], rows[0][j + 1], rows[1][j + 1], rows[1][j]); Q(rows[1][j], rows[1][j + 1], rows[2][j + 1], rows[2][j]); Q(rows[2][j], rows[2][j + 1], rowsIn[j + 1], rowsIn[j]); }
      for (const j of [0, NC]) Q(rows[0][j], rows[1][j], rows[2][j], rowsIn[j]);
      { const pts = []; for (let j = 0; j <= NC; j++) { const t = g + (TAU - 2 * g) * j / NC; const yy = y0 + hh(t) - 0.0062; pts.push([0.0797 * Math.sin(t), yy, 0.0697 * Math.cos(t), Math.sin(t), Math.cos(t)]); } strip(pts, 0.0017, base, 0.74, false); }
      if (o.collarBtns && kind !== 'cQa') {
        const t = g + 0.1;
        [0.35, 0.72].forEach((k) => { if (kind === 'cBd' && k > 0.5) return; disc([0.0812 * Math.sin(t), y0 + h * k, 0.0712 * Math.cos(t), Math.sin(t), Math.cos(t)], 0.005, BF, 0.0012, 1); });
      }
      if (kind === 'cQa') {
        disc([0, y0 + 0.009, 0.072, 0, 1], 0.0052, BF, 0.002, 1);
        for (const S of [1, -1]) {
          const NL = 26; const inner = []; const mid = []; const outer = [];
          for (let k = 0; k <= NL; k++) {
            const t = S > 0 ? g + (Math.PI - g) * k / NL : TAU - g - (Math.PI - g) * k / NL;
            const u = k / NL;
            const drop = 0.036 + 0.05 * Math.pow(Math.max(0, 1 - u / 0.3), 1.6);
            const spread = 0.03 + 0.024 * Math.max(0, 1 - u / 0.35);
            const yt = y0 + h + 0.001;
            inner.push(V(0.078 * Math.sin(t), yt, 0.068 * Math.cos(t), base, 0.9));
            mid.push(V((0.078 + spread * 0.55) * Math.sin(t), yt - drop * 0.35 + 0.006, (0.068 + spread * 0.55) * Math.cos(t), base, 1));
            outer.push(V((0.078 + spread) * Math.sin(t) * (u < 0.08 ? 0.92 : 1), yt - drop, (0.068 + spread) * Math.cos(t), base, 0.92));
          }
          for (let k = 0; k < NL; k++) { Q(inner[k], inner[k + 1], mid[k + 1], mid[k]); Q(mid[k], mid[k + 1], outer[k + 1], outer[k]); }
        }
      }
    } else {
      { const pts = []; for (let j = 0; j < 64; j++) { const t = j / 64 * TAU; pts.push([0.0755 * Math.sin(t), 1.389, 0.0655 * Math.cos(t), Math.sin(t), Math.cos(t)]); } strip(pts, 0.006, base, 0.85, true); }
      const path = []; for (let k = 0; k <= 16; k++) { const y = 1.384 - k / 16 * 0.22; path.push(surf(0.012, y, false, 0.008)); }
      let pr = null;
      path.forEach((p) => { const row = []; for (let j = 0; j < 10; j++) { const t = j / 10 * TAU; row.push(V(p[0] + Math.cos(t) * 0.0035, p[1], p[2] + Math.sin(t) * 0.0035, base, 0.95)); } if (pr) for (let j = 0; j < 10; j++) Q(pr[j], pr[(j + 1) % 10], row[(j + 1) % 10], row[j]); pr = row; });
      const e = path[path.length - 1]; let pr2 = null;
      for (let k = 0; k <= 6; k++) { const y = e[1] - k * 0.012; const r = 0.004 + k * 0.0022; const row = []; for (let j = 0; j < 14; j++) { const t = j / 14 * TAU; row.push(V(e[0] + Math.cos(t) * r, y, e[2] + 0.004 + Math.sin(t) * r, base, 0.97 - k * 0.03)); } if (pr2) for (let j = 0; j < 14; j++) Q(pr2[j], pr2[(j + 1) % 14], row[(j + 1) % 14], row[j]); pr2 = row; }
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
    // ---- soft occlusion: arms shade the body, the body shades the inner arms ----
    for (let v = 0; v < nV; v++) {
      const kd = M[v * 3 + 2]; if (!kd) continue;
      const px = P[v * 3]; const py = P[v * 3 + 1]; const pz = P[v * 3 + 2];
      const nx = nv[v * 3]; const ny = nv[v * 3 + 1]; const nz = nv[v * 3 + 2];
      let occ = 0;
      if (kd === 1) {
        for (const A of ARMS) {
          const ax = A[1][0] - A[0][0]; const ay = A[1][1] - A[0][1]; const az = A[1][2] - A[0][2];
          let t = ((px - A[0][0]) * ax + (py - A[0][1]) * ay + (pz - A[0][2]) * az) / (ax * ax + ay * ay + az * az);
          t = Math.max(0, Math.min(1, t));
          const qx = A[0][0] + ax * t - px; const qy = A[0][1] + ay * t - py; const qz = A[0][2] + az * t - pz;
          const dd = Math.hypot(qx, qy, qz) || 1e-4; const cs = (nx * qx + ny * qy + nz * qz) / dd;
          if (cs > 0) occ += cs * Math.min(1, Math.pow(0.066 / dd, 2));
        }
      } else if (py < 1.33) {
        const r = at(Math.max(yHem, py)); const Lx = Math.hypot(px, pz) || 1e-4;
        const rb = 1 / Math.sqrt(Math.pow(px / Lx / r[0], 2) + Math.pow(pz / Lx / r[1], 2));
        const cs = -(nx * px + nz * pz) / Lx;
        if (cs > 0) occ += cs * Math.min(1, Math.pow(rb / Lx, 2.2)) * 0.85;
      }
      M[v * 3] *= 1 - Math.min(0.6, occ * 0.8);
      M[v * 3 + 2] = 0;
    }
    return { p: new Float32Array(P), n: nv, c: new Float32Array(C), m: new Float32Array(M), i: new Uint16Array(I) };
  }
}
