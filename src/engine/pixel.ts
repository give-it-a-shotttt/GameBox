import { NUM } from '../core/fonts';
import { Stick } from '../core/stick';
import type { Dir, GameCtx, GameFactory, OverInfo } from '../core/types';

const STEP = 1 / 60;
export type Sheets = Record<string, HTMLImageElement>;
interface Bit { x: number; y: number; vx: number; vy: number; c: string; t: number; g: number; s: number }
interface Txt { s: string; x: number; y: number; size: number; c: string; a: CanvasTextAlign; al: number; line: string }

/** 도트 게임 바탕. 작은 캔버스에 그려 점이 살아 있게 키우고, 글자만 선명한 캔버스에 겹친다. */
export abstract class PxGame {
  /** 도트 대신 선명한 선으로 그리는 게임 */
  crisp = false;
  live = false; t = 0; view = { x: 0, y: 0, w: 0, h: 0 }; cam = { x: 0, y: 0 };
  g!: CanvasRenderingContext2D; stick!: Stick;
  private acc = 0; protected hold = 0; protected bits: Bit[] = []; private txts: Txt[] = []; private floats: { s: string; x: number; y: number; t: number; c: string; size: number }[] = [];
  private shakeT = 0; private shakeP = 0; private timers: { t: number; f: () => void }[] = []; private offs: (() => void)[] = []; private white = new Map<string, HTMLCanvasElement>(); protected k = 1; font = (px: number) => `700 ${px}px ${NUM}`;
  constructor(public ctx: GameCtx, public W: number, public H: number, public img: Sheets, protected lo: HTMLCanvasElement, protected hi: HTMLCanvasElement) {}
  abstract build(): void;
  begin(): void {}
  abstract tick(dt: number): void;
  abstract draw(g: CanvasRenderingContext2D): void;
  auto(): void {}

  init() { this.stick = new Stick(this.ctx.mount); this.g = this.lo.getContext('2d')!; this.fit(); this.build(); }
  fit() {
    const w = Math.max(1, this.ctx.mount.clientWidth), h = Math.max(1, this.ctx.mount.clientHeight), k = this.k = Math.min(w / this.W, h / this.H), dpr = Math.min(2, devicePixelRatio || 1);
    this.lo.width = this.crisp ? w * dpr : Math.ceil(w / k); this.lo.height = this.crisp ? h * dpr : Math.ceil(h / k); this.lo.style.imageRendering = this.crisp ? 'auto' : 'pixelated'; this.hi.width = w * dpr; this.hi.height = h * dpr;
    this.view = { x: this.W / 2 - w / k / 2, y: this.H / 2 - h / k / 2, w: w / k, h: h / k };
  }
  step(dt: number) {
    if (this.hold > 0) this.hold -= dt;
    else if (this.live) { this.acc += Math.min(dt, 0.1); while (this.acc >= STEP && this.live && this.hold <= 0) { this.acc -= STEP; this.t += STEP; if (this.ctx.demo) this.auto(); this.tick(STEP); } }
    for (const q of [...this.timers]) if ((q.t -= dt) <= 0) { this.timers.splice(this.timers.indexOf(q), 1); q.f(); }
    for (const b of this.bits) { b.t -= dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; } this.bits = this.bits.filter(b => b.t > 0);
    for (const f of this.floats) { f.t -= dt; f.y -= dt * 18; } this.floats = this.floats.filter(f => f.t > 0);
    const g = this.g, v = this.view; let sx = 0, sy = 0; if (this.shakeT > 0) { this.shakeT -= dt; sx = Math.round((Math.random() - 0.5) * this.shakeP); sy = Math.round((Math.random() - 0.5) * this.shakeP); }
    const R = this.crisp ? this.lo.width / v.w : 1, rd = (n: number) => (this.crisp ? n : Math.round(n)), ox = rd(-v.x - this.cam.x + sx), oy = rd(-v.y - this.cam.y + sy);
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = this.crisp; g.globalAlpha = 1; g.clearRect(0, 0, this.lo.width, this.lo.height); g.setTransform(R, 0, 0, R, ox * R, oy * R); this.draw(g);
    for (const b of this.bits) { g.fillStyle = b.c; const s = b.t < 0.15 ? 1 : b.s; g.fillRect(Math.round(b.x), Math.round(b.y), s, s); }
    const q = this.hi.getContext('2d')!, z = this.hi.width / v.w; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, this.hi.width, this.hi.height);
    for (const f of this.floats) this.text(f.s, f.x, f.y, f.size, f.c, 'center', Math.min(1, f.t * 3));
    for (const e of this.txts) { q.globalAlpha = e.al; q.font = this.font(e.size * z); q.textAlign = e.a; q.textBaseline = 'middle'; q.lineJoin = 'round'; if (e.line) { q.lineWidth = e.size * z * 0.24; q.strokeStyle = e.line; q.strokeText(e.s, (e.x + ox) * z, (e.y + oy) * z); } q.fillStyle = e.c; q.fillText(e.s, (e.x + ox) * z, (e.y + oy) * z); }
    this.txts.length = 0;
  }
  every(s: number) { return Math.floor(this.t / s) !== Math.floor((this.t - STEP) / s); }
  end(info: OverInfo = {}, delay = 0.8) { if (!this.live) return; this.live = false; this.after(delay, () => this.ctx.over(info)); }
  after(t: number, f: () => void) { this.timers.push({ t, f }); }
  /** 맞는 순간 잠깐 멈춘다 */
  freeze(s: number) { this.hold = Math.max(this.hold, s); }
  shake(p = 4, s = 0.15) { if (!this.ctx.reduced) { this.shakeP = p; this.shakeT = s; } }
  burst(x: number, y: number, c: string | string[], n = 8, v = 70, grav = 160, s = 2) { for (let i = 0; i < (this.ctx.reduced ? n / 3 : n); i++) { const a = Math.random() * 6.3, p = v * (0.3 + Math.random() * 0.7); this.bits.push({ x, y, vx: Math.cos(a) * p, vy: Math.sin(a) * p - grav * 0.15, c: typeof c === 'string' ? c : c[i % c.length]!, t: 0.25 + Math.random() * 0.4, g: grav, s }); } }
  float(x: number, y: number, s: string, c = '#ffffff', size = 9) { this.floats.push({ x, y, s, c, size, t: 0.8 }); }
  text(s: string, x: number, y: number, size = 9, c = '#ffffff', a: CanvasTextAlign = 'center', al = 1, line = '#1d1f38') { this.txts.push({ s, x, y, size, c, a, al, line }); }
  /** 시트의 한 칸을 가운데 기준으로 그린다 */
  spr(name: string, col: number, row: number, cw: number, ch: number, x: number, y: number, o: { flip?: boolean; rot?: number; sx?: number; sy?: number; flash?: boolean; a?: number } = {}) {
    let src: CanvasImageSource = this.img[name]!;
    if (o.flash) { let w = this.white.get(name); if (!w) { const i = this.img[name]!; w = document.createElement('canvas'); w.width = i.width; w.height = i.height; const c = w.getContext('2d')!; c.drawImage(i, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, w.width, w.height); this.white.set(name, w); } src = w; }
    const g = this.g; g.save(); g.translate(Math.round(x), Math.round(y)); if (o.rot) g.rotate(o.rot); g.scale((o.flip ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1); if (o.a !== undefined) g.globalAlpha = o.a; g.drawImage(src, col * cw, row * ch, cw, ch, -cw / 2, -ch / 2, cw, ch); g.restore();
  }
  box(x: number, y: number, w: number, h: number, c: string) { this.g.fillStyle = c; this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  disc(x: number, y: number, r: number, c: string) { const g = this.g; g.fillStyle = c; x = Math.round(x); y = Math.round(y); for (let j = -Math.floor(r); j <= r; j++) { const w = Math.floor(Math.sqrt(Math.max(0, r * r - j * j))); g.fillRect(x - w, y + j, w * 2 + 1, 1); } }
  /** 키보드와 조이스틱을 합친 방향 */
  axis() { const i = this.ctx.input; let x = (i.held('right') ? 1 : 0) - (i.held('left') ? 1 : 0), y = (i.held('down') ? 1 : 0) - (i.held('up') ? 1 : 0); if (this.stick.on) { x = this.stick.x; y = this.stick.y; } const l = Math.hypot(x, y); return l > 1 ? { x: x / l, y: y / l } : { x, y }; }
  press(fn: (d: Dir) => void) { this.offs.push(this.ctx.input.onPress(d => { if (this.live) fn(d); })); }
  /** raw 키를 누른 순간 */
  onKey(fn: (code: string) => void) { this.offs.push(this.ctx.input.onKey(c => { if (this.live) fn(c); })); }
  private ptr(type: string, fn: (x: number, y: number, e: PointerEvent) => void) { const el = this.ctx.mount, h = (e: PointerEvent) => { if (!this.live) return; const r = el.getBoundingClientRect(); fn((e.clientX - r.left) / this.k + this.view.x + this.cam.x, (e.clientY - r.top) / this.k + this.view.y + this.cam.y, e); }; el.addEventListener(type as 'pointerdown', h); this.offs.push(() => el.removeEventListener(type as 'pointerdown', h)); }
  down(fn: (x: number, y: number, e: PointerEvent) => void) { this.ptr('pointerdown', fn); }
  move(fn: (x: number, y: number, e: PointerEvent) => void) { this.ptr('pointermove', fn); }
  up(fn: (x: number, y: number, e: PointerEvent) => void) { this.ptr('pointerup', fn); }
  dispose() { this.offs.forEach(f => f()); this.stick.destroy(); }
}

export const loadImage = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

export function pxGame(Main: new (...a: ConstructorParameters<typeof PxGame>) => PxGame, W: number, H: number, sheets: Record<string, string> = {}): GameFactory {
  return async ctx => {
    const img: Sheets = {}; await Promise.all(Object.entries(sheets).map(async ([k, s]) => { img[k] = await loadImage(s); }));
    const lo = document.createElement('canvas'), hi = document.createElement('canvas'); lo.style.imageRendering = 'pixelated'; hi.style.pointerEvents = 'none'; for (const c of [lo, hi]) { c.style.cssText += ';position:absolute;inset:0;width:100%;height:100%'; ctx.mount.append(c); }
    let game = new Main(ctx, W, H, img, lo, hi); game.init(); const ro = new ResizeObserver(() => game.fit()); ro.observe(ctx.mount);
    let last = performance.now(), run = true, id = 0; const loop = (n: number) => { const dt = Math.min(0.1, (n - last) / 1000); last = n; if (run) game.step(dt); id = requestAnimationFrame(loop); }; id = requestAnimationFrame(loop);
    (window as unknown as Record<string, unknown>).__scene = () => game;
    return {
      start() { game.live = true; game.begin(); }, pause() { run = false; }, resume() { run = true; },
      restart() { run = true; ctx.dock.innerHTML = ''; game.dispose(); game = new Main(ctx, W, H, img, lo, hi); game.init(); },
      destroy() { ro.disconnect(); cancelAnimationFrame(id); game.dispose(); lo.remove(); hi.remove(); },
    };
  };
}
