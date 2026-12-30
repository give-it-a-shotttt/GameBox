/**
 * 고품질 도트 바탕. 작은 캔버스에 그린 그림을 WebGL로 키우면서 빛 번짐, 충격파, 색 보정, 화면 가장자리 어둡기를 더한다.
 * 빛은 gg에 따로 그린다. gg에 그린 색은 주변을 밝히고 번진다.
 */
import FONT from 'galmuri/dist/Galmuri11-Bold.woff2?url';
import type { GameFactory } from '../core/types';
import { loadImage, PxGame, type Sheets } from './pixel';

export type Frames = Record<string, number[]>;
export interface Look { flip?: boolean; flash?: number; tint?: string; a?: number; sx?: number; sy?: number; rot?: number; add?: number; clipY?: number }
export interface Grade { mul?: [number, number, number]; add?: [number, number, number]; sat?: number; vig?: number; bloom?: number; light?: number; thr?: number; ab?: number }
interface Spark { x: number; y: number; vx: number; vy: number; g: number; drag: number; t: number; T: number; s: number; c: string; glow: number; turn: number }

const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const BRIGHT = `#version 300 es
precision mediump float; in vec2 v; out vec4 o; uniform sampler2D s, g; uniform float thr;
void main(){ vec3 c = texture(s, v).rgb, l = texture(g, v).rgb; float m = max(c.r, max(c.g, c.b)); o = vec4(l + c * smoothstep(thr, 1.05, m) * .55, 1.); }`;
const FINAL = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D s, b; uniform vec2 sz, out_; uniform vec4 w[4]; uniform vec3 mul, add; uniform vec4 fl; uniform vec4 fx; uniform float ab, vh;
vec3 px(vec2 uv){ vec2 t = uv * sz, i = floor(t - .5) + .5, f = t - i, k = out_ / sz; f = clamp((f - .5) * k + .5, 0., 1.); return texture(s, (i + f) / sz).rgb; }
vec3 bl(vec2 uv, float l){ vec2 e = exp2(l) * .5 / sz; return (textureLod(b, uv + e, l).rgb + textureLod(b, uv - e, l).rgb + textureLod(b, uv + vec2(e.x, -e.y), l).rgb + textureLod(b, uv + vec2(-e.x, e.y), l).rgb) * .25; }
void main(){ vec2 uv = v; for (int i = 0; i < 4; i++) if (w[i].w > 0.) { vec2 d = (uv - w[i].xy) * sz; float r = length(d), q = (r - w[i].z) / 14.; uv -= d / max(r, 1.) * exp(-q * q) * w[i].w / sz; }
 vec3 c = px(uv); if (ab > 0.) { vec2 d = (uv - .5) * ab / sz * 2.; c.r = px(uv + d).r; c.b = px(uv - d).b; }
 vec3 g1 = bl(uv, 1.), g2 = bl(uv, 2.5), g3 = bl(uv, 4.), g4 = bl(uv, 5.5); vec3 L = g2 * .35 + g3 * .4 + g4 * .45; c = c * (1. + L * fx.z) + (g1 * .22 + g2 * .24 + g3 * .22 + g4 * .2) * fx.y;
 float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, fx.x) * mul + add; vec2 q = (v - .5) * vec2(1., 1.); c *= 1. - fx.w * smoothstep(.18, .62, dot(q, q) * 1.5); c = mix(c, fl.rgb, fl.a); o = vec4(c, 1.); }`;

class Fx {
  private gl: WebGL2RenderingContext | null; private p1!: WebGLProgram; private p2!: WebGLProgram; private ts!: WebGLTexture; private tg!: WebGLTexture; private tb!: WebGLTexture; private fb!: WebGLFramebuffer; private bw = 0; private bh = 0; private U = new Map<string, WebGLUniformLocation | null>();
  constructor(public cv: HTMLCanvasElement) {
    const gl = this.gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return;
    this.setup(); cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => this.setup());
  }
  get ok() { return !!this.gl; }
  private setup() {
    const gl = this.gl!; this.U.clear(); this.bw = 0;
    const mk = (f: string) => { const p = gl.createProgram()!; for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]] as const) { const h = gl.createShader(t)!; gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return p; };
    this.p1 = mk(BRIGHT); this.p2 = mk(FINAL); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const tx = (min: number) => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
    this.ts = tx(gl.LINEAR); this.tg = tx(gl.LINEAR); this.tb = tx(gl.LINEAR_MIPMAP_LINEAR); this.fb = gl.createFramebuffer()!;
  }
  private u(p: WebGLProgram, n: string) { const k = (p === this.p1 ? 'a' : 'b') + n; if (!this.U.has(k)) this.U.set(k, this.gl!.getUniformLocation(p, n)); return this.U.get(k)!; }
  render(lo: HTMLCanvasElement, glow: HTMLCanvasElement, G: Required<Grade>, waves: Float32Array, flash: number[]) {
    const gl = this.gl; if (!gl || gl.isContextLost()) return; const w = lo.width, h = lo.height; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.ts); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lo); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, glow);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.tb); if (this.bw !== w || this.bh !== h) { this.bw = w; this.bh = h; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tb, 0); }
    gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, w, h); gl.useProgram(this.p1); gl.uniform1i(this.u(this.p1, 's'), 0); gl.uniform1i(this.u(this.p1, 'g'), 1); gl.uniform1f(this.u(this.p1, 'thr'), G.thr); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, this.tb); gl.generateMipmap(gl.TEXTURE_2D); gl.viewport(0, 0, this.cv.width, this.cv.height); const p = this.p2; gl.useProgram(p); gl.uniform1i(this.u(p, 's'), 0); gl.uniform1i(this.u(p, 'b'), 2); gl.uniform2f(this.u(p, 'sz'), w, h); gl.uniform2f(this.u(p, 'out_'), this.cv.width, this.cv.height);
    gl.uniform4fv(this.u(p, 'w'), waves); gl.uniform3fv(this.u(p, 'mul'), G.mul); gl.uniform3fv(this.u(p, 'add'), G.add); gl.uniform4f(this.u(p, 'fl'), flash[0]!, flash[1]!, flash[2]!, flash[3]!); gl.uniform4f(this.u(p, 'fx'), G.sat, G.bloom, G.light, G.vig); gl.uniform1f(this.u(p, 'ab'), G.ab); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

const RGB = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export abstract class HdGame extends PxGame {
  fx!: Fx; gg!: CanvasRenderingContext2D; tall = false; at: Record<string, Frames> = {};
  grade: Required<Grade> = { mul: [1, 1, 1], add: [0, 0, 0], sat: 1.05, vig: 0.42, bloom: 1, light: 0.9, thr: 0.72, ab: 0 };
  slow = 1; protected sparks: Spark[] = []; private waves: { x: number; y: number; t: number; T: number; r: number; p: number }[] = []; private fl = [1, 1, 1, 0]; private flT = 1; private hue = new Map<string, HTMLCanvasElement>(); private halo = new Map<string, HTMLCanvasElement>();
  override font = (px: number) => `700 ${px}px Galmuri11B, "Pretendard Variable", sans-serif`;
  /** 화면 비율에 맞는 논리 크기. 세로 화면이면 tall이 켜진다 */
  dims(_w: number, _h: number, _tall: boolean): [number, number] { return [480, 270]; }
  /** gg는 g와 같은 좌표를 쓴다 */
  abstract paint(g: CanvasRenderingContext2D, gg: CanvasRenderingContext2D): void;
  override fit() {
    const w = Math.max(1, this.ctx.mount.clientWidth), h = Math.max(1, this.ctx.mount.clientHeight); this.tall = h > w * 1.05; [this.W, this.H] = this.dims(w, h, this.tall); super.fit();
    if (!this.gg) this.gg = document.createElement('canvas').getContext('2d')!; this.gg.canvas.width = this.lo.width; this.gg.canvas.height = this.lo.height; const d = Math.min(1.5, devicePixelRatio || 1); this.fx.cv.width = Math.round(w * d); this.fx.cv.height = Math.round(h * d);
  }
  draw(g: CanvasRenderingContext2D) { const q = this.gg; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.fillStyle = '#000'; q.fillRect(0, 0, q.canvas.width, q.canvas.height); q.setTransform(g.getTransform()); q.globalCompositeOperation = 'lighter'; q.imageSmoothingEnabled = false; this.paint(g, q); this.drawSparks(g, q); }
  override step(dt: number) {
    const d = dt * this.slow; for (const s of this.sparks) { s.t -= d; s.vy += s.g * d; const k = Math.exp(-s.drag * d); s.vx *= k; s.vy *= k; if (s.turn) { const c = Math.cos(s.turn * d), q = Math.sin(s.turn * d), a = s.vx; s.vx = a * c - s.vy * q; s.vy = a * q + s.vy * c; } s.x += s.vx * d; s.y += s.vy * d; } this.sparks = this.sparks.filter(s => s.t > 0); for (const w of this.waves) w.t += d; this.waves = this.waves.filter(w => w.t < w.T); if (this.fl[3]! > 0) this.fl[3] = Math.max(0, this.fl[3]! - dt / this.flT);
    super.step(d);
    const W = new Float32Array(16), v = this.view; this.waves.slice(-4).forEach((w, i) => { const k = w.t / w.T; W[i * 4] = (w.x - this.cam.x - v.x) / v.w; W[i * 4 + 1] = 1 - (w.y - this.cam.y - v.y) / v.h; W[i * 4 + 2] = w.r * (1 - (1 - k) ** 2); W[i * 4 + 3] = w.p * (1 - k); }); this.fx.render(this.lo, this.gg.canvas, this.grade, W, this.fl);
  }
  flash(c = '#ffffff', a = 0.6, t = 0.25) { if (this.ctx.reduced) a *= 0.35; this.fl = [...RGB(c), a]; this.flT = t / a; }
  wave(x: number, y: number, r = 120, p = 7, T = 0.45) { if (!this.ctx.reduced) this.waves.push({ x, y, t: 0, T, r, p }); }
  /** 빛 덩어리. 밝히기만 하고 도트에는 그려지지 않는다 */
  lit(x: number, y: number, r: number, c: string, a = 1) { let h = this.halo.get(c); if (!h) { h = document.createElement('canvas'); h.width = h.height = 64; const q = h.getContext('2d')!, d = q.createRadialGradient(32, 32, 0, 32, 32, 32), [R, G, B] = RGB(c).map(n => Math.round(n * 255)); for (const [s, o] of [[0, 1], [0.3, 0.55], [0.65, 0.16], [1, 0]] as const) d.addColorStop(s, `rgba(${R},${G},${B},${o})`); q.fillStyle = d; q.fillRect(0, 0, 64, 64); this.halo.set(c, h); } this.gg.globalAlpha = Math.min(1, a); this.gg.drawImage(h, x - r, y - r, r * 2, r * 2); this.gg.globalAlpha = 1; }
  spark(x: number, y: number, o: { n?: number; c?: string | string[]; v?: number; g?: number; s?: number; t?: number; drag?: number; glow?: number; a?: number; spread?: number; r?: number; turn?: number } = {}) {
    const n = Math.ceil((o.n ?? 8) * (this.ctx.reduced ? 0.35 : 1)); if (this.sparks.length > 700) return;
    for (let i = 0; i < n; i++) { const a = (o.a ?? 0) + (Math.random() - 0.5) * (o.spread ?? 6.283), v = (o.v ?? 80) * (0.25 + Math.random() * 0.75), T = (o.t ?? 0.6) * (0.5 + Math.random() * 0.7), r = (o.r ?? 0) * Math.sqrt(Math.random()), q = Math.random() * 6.283; this.sparks.push({ x: x + Math.cos(q) * r, y: y + Math.sin(q) * r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 0, drag: o.drag ?? 1.5, t: T, T, s: o.s ?? 2, c: Array.isArray(o.c) ? o.c[Math.floor(Math.random() * o.c.length)]! : o.c ?? '#ffffff', glow: o.glow ?? 1, turn: (o.turn ?? 0) * (Math.random() - 0.5) }); }
  }
  private drawSparks(g: CanvasRenderingContext2D, q: CanvasRenderingContext2D) { for (const s of this.sparks) { const k = s.t / s.T, z = Math.max(1, Math.round(s.s * Math.min(1, k * 1.6))), x = Math.round(s.x - z / 2), y = Math.round(s.y - z / 2); g.fillStyle = s.c; g.fillRect(x, y, z, z); if (s.glow) { q.globalAlpha = Math.min(1, k * 1.5) * s.glow; q.fillStyle = s.c; q.fillRect(x - 1, y - 1, z + 2, z + 2); q.globalAlpha = 1; } } }
  /** 아틀라스에서 한 장을 그린다. 기준점은 발바닥 가운데 */
  pic(at: string, name: string, x: number, y: number, o: Look = {}) {
    const f = this.at[at]?.[name]; if (!f || !f[2]) return; let src: CanvasImageSource = this.img[at]!; const c = o.flash ? '#ffffff' : o.tint; if (c) src = this.solid(at, c);
    const g = this.g, [sx, sy, w, h, ox, oy] = f as [number, number, number, number, number, number]; g.save(); g.translate(Math.round(x), Math.round(y)); if (o.rot) g.rotate(o.rot); if (o.flip || o.sx || o.sy) g.scale((o.flip ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1); const hh = o.clipY !== undefined ? Math.max(0, Math.min(h, h - o.clipY)) : h, cut = h - hh;
    if (hh > 0) { g.globalAlpha = o.a ?? 1; if (o.flash && o.flash < 1) { g.drawImage(this.img[at]!, sx, sy + cut, w, hh, ox, oy + cut, w, hh); g.globalAlpha = o.flash; } g.drawImage(src, sx, sy + cut, w, hh, ox, oy + cut, w, hh);
      if (o.add) { const q = this.gg; q.save(); q.translate(Math.round(x), Math.round(y)); if (o.rot) q.rotate(o.rot); if (o.flip || o.sx || o.sy) q.scale((o.flip ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1); q.globalAlpha = o.add; q.drawImage(src, sx, sy + cut, w, hh, ox, oy + cut, w, hh); q.restore(); } }
    g.restore();
  }
  private solid(at: string, c: string) { const k = at + c; let w = this.hue.get(k); if (!w) { const i = this.img[at]!; w = document.createElement('canvas'); w.width = i.width; w.height = i.height; const q = w.getContext('2d')!; q.drawImage(i, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, w.width, w.height); this.hue.set(k, w); } return w; }
  clearHue() { this.hue.clear(); }
  shade(x: number, y: number, w: number, a = 0.4) { const g = this.g; g.globalAlpha = a; g.fillStyle = '#05060f'; const h = Math.max(2, Math.round(w * 0.16)); for (let j = -h; j <= h; j++) { const r = Math.round(w / 2 * Math.sqrt(1 - (j / (h + 0.5)) ** 2)); g.fillRect(Math.round(x) - r, Math.round(y) + j, r * 2, 1); } g.globalAlpha = 1; }
  /** 도트 막대 */
  bar(x: number, y: number, w: number, h: number, k: number, c: string, lag = k, bg = '#241a30') { this.box(x - 1, y - 1, w + 2, h + 2, '#0c0a16'); this.box(x, y, w, h, bg); if (lag > k) this.box(x, y, Math.round(w * Math.min(1, lag)), h, '#fff0c0'); const q = Math.round(w * Math.max(0, Math.min(1, k))); if (q > 0) { this.box(x, y, q, h, c); this.g.globalAlpha = 0.35; this.box(x, y, q, 1, '#ffffff'); this.g.globalAlpha = 1; } }
  /** 모서리를 깎은 도트 창 */
  panel(x: number, y: number, w: number, h: number, c = '#141226', line = '#5a5488', a = 0.9) { const g = this.g; g.globalAlpha = a; this.box(x + 1, y, w - 2, h, c); this.box(x, y + 1, w, h - 2, c); g.globalAlpha = 1; this.box(x + 1, y, w - 2, 1, line); this.box(x + 1, y + h - 1, w - 2, 1, line); this.box(x, y + 1, 1, h - 2, line); this.box(x + w - 1, y + 1, 1, h - 2, line); }
  async need(at: string, src: string, f?: Frames) { if (!this.img[at]) this.img[at] = await loadImage(src); if (f) this.at[at] = f; }
}
export type HdCtor = new (...a: ConstructorParameters<typeof PxGame>) => HdGame;
let fontReady: Promise<unknown> | null = null;
export function hdGame(Main: HdCtor, sheets: Record<string, [string, Frames?]>): GameFactory {
  return async ctx => {
    fontReady ??= new FontFace('Galmuri11B', `url(${FONT})`).load().then(f => document.fonts.add(f)).catch(() => 0);
    const img: Sheets = {}, at: Record<string, Frames> = {}; await Promise.all([Promise.race([fontReady, new Promise(r => setTimeout(r, 2500))]), ...Object.entries(sheets).map(async ([k, [s, f]]) => { img[k] = await loadImage(s); if (f) at[k] = f; })]);
    const lo = document.createElement('canvas'), out = document.createElement('canvas'), hi = document.createElement('canvas'), fx = new Fx(out); hi.style.pointerEvents = 'none'; for (const c of [fx.ok ? out : lo, hi]) { c.style.cssText += ';position:absolute;inset:0;width:100%;height:100%'; ctx.mount.append(c); }
    const make = () => { const m = new Main(ctx, 480, 270, img, lo, hi); m.fx = fx; m.at = at; m.init(); return m; }; let game = make(); const ro = new ResizeObserver(() => game.fit()); ro.observe(ctx.mount);
    let last = performance.now(), run = true, id = 0; const loop = (n: number) => { const dt = Math.min(0.1, (n - last) / 1000); last = n; if (run) game.step(dt); id = requestAnimationFrame(loop); }; id = requestAnimationFrame(loop); (window as unknown as Record<string, unknown>).__scene = () => game;
    return {
      start() { game.live = true; game.begin(); }, pause() { run = false; }, resume() { run = true; }, restart() { run = true; ctx.dock.innerHTML = ''; game.dispose(); game = make(); },
      destroy() { ro.disconnect(); cancelAnimationFrame(id); game.dispose(); for (const c of [lo, out, hi]) c.remove(); },
    };
  };
}
