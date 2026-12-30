import Phaser from 'phaser';
import { hex, lighten, darken } from '../core/palette';
import type { Dir, GameCtx, GameFactory, OverInfo } from '../core/types';

export { Phaser };
export const FONT = '"Pretendard Variable", Pretendard, sans-serif';
export const NUM = 'Poppins, "Pretendard Variable", sans-serif';
const STEP = 1 / 60;
type Img = Phaser.GameObjects.Image;

/**
 * 2D 게임 바탕. 게임은 W×H 안에만 그리고, 남는 화면은 배경이 채운다.
 * tick()은 화면 주사율과 상관없이 1초에 60번 불린다.
 */
export abstract class PScene extends Phaser.Scene {
  ctx!: GameCtx; W = 0; H = 0;
  live = false; t = 0;
  view = { x: 0, y: 0, w: 0, h: 0 };
  private acc = 0; private bgs: Img[] = []; private zoom = 1; offs: (() => void)[] = [];
  private emitters = new Map<string, Phaser.GameObjects.Particles.ParticleEmitter>();

  // 이름이 없으면 다시 하기 때 이전 장면이 지워지지 않는다.
  constructor() { super('main'); }
  abstract build(): void;
  begin(): void {}
  tick(_dt: number): void {}
  auto(): void {}
  onFit(): void {}

  create() {
    this.fit(); this.build(); this.fit();
    this.events.once(Phaser.Scenes.Events.DESTROY, () => { this.live = false; this.offs.forEach(f => f()); });
  }
  override update(_t: number, delta: number) {
    if (!this.live) return;
    this.acc += Math.min(delta, 100) / 1000;
    while (this.acc >= STEP && this.live) { this.acc -= STEP; this.t += STEP; if (this.ctx.demo) this.auto(); this.tick(STEP); }
  }
  fit() {
    const { width, height } = this.scale, z = Math.min(width / this.W, height / this.H), cam = this.cameras.main;
    this.zoom = z; cam.setZoom(z); cam.centerOn(this.W / 2, this.H / 2);
    const w = width / z, h = height / z;
    this.view = { x: this.W / 2 - w / 2, y: this.H / 2 - h / 2, w, h };
    this.bgs.forEach(b => b.setPosition(width / 2, height / 2).setDisplaySize(w + 80, h + 80));
    this.onFit();
  }
  /** s초마다 한 번 참 */
  every(s: number) { return Math.floor(this.t / s) !== Math.floor((this.t - STEP) / s); }
  end(info: OverInfo = {}, delay = 700) { if (!this.live) return; this.live = false; this.time.delayedCall(delay, () => this.ctx.over(info)); }

  // ── 그림 도구 ──
  tex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
    if (!this.textures.exists(key)) {
      const c = this.textures.createCanvas(key, Math.ceil(w * 2), Math.ceil(h * 2))!, g = c.getContext();
      g.scale(2, 2); g.lineJoin = g.lineCap = 'round'; draw(g); c.refresh();
    }
    return key;
  }
  /** tex로 만든 그림은 2배 해상도라 0.5배로 놓는다. */
  img(x: number, y: number, key: string, scale = 1) { const i = this.add.image(x, y, key); i.setScale(scale / 2); return i; }
  bg(top: string, bottom: string) {
    const i = this.add.image(0, 0, this.tex(`bg${top}${bottom}`, 4, 256, g => {
      const l = g.createLinearGradient(0, 0, 0, 256); l.addColorStop(0, top); l.addColorStop(1, bottom); g.fillStyle = l; g.fillRect(0, 0, 4, 256);
    })).setDepth(-100).setScrollFactor(0);
    this.bgs.push(i); return i;
  }
  txt(x: number, y: number, s: string, size = 32, color = '#ffffff', o: Phaser.Types.GameObjects.Text.TextStyle = {}) {
    return this.add.text(x, y, s, { fontFamily: FONT, fontSize: `${size}px`, fontStyle: '600', color, resolution: Math.min(3, Math.max(1, Math.ceil(this.zoom))), ...o }).setOrigin(0.5);
  }
  rect(x: number, y: number, w: number, h: number, r: number, color: string, alpha = 1) {
    const g = this.add.graphics(); g.fillStyle(hex(color), alpha).fillRoundedRect(-w / 2, -h / 2, w, h, r); return g.setPosition(x, y);
  }

  // ── 손맛 ──
  burst(x: number, y: number, color: string, n = 12, speed = 260, size = 1) {
    const key = color + size; let e = this.emitters.get(key);
    if (!e) {
      this.tex('dot', 16, 16, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(8, 8, 8, 0, 7); g.fill(); });
      e = this.add.particles(0, 0, 'dot', { emitting: false, speed: { min: speed * 0.3, max: speed }, lifespan: { min: 300, max: 650 }, scale: { start: 0.5 * size, end: 0 }, gravityY: 500, tint: hex(color) }).setDepth(900);
      this.emitters.set(key, e);
    }
    e.explode(this.ctx.reduced ? Math.ceil(n / 4) : n, x, y);
  }
  float(x: number, y: number, s: string, color = '#ffffff', size = 34) {
    const o = this.txt(x, y, s, size, color, { fontFamily: NUM, fontStyle: '700', stroke: '#1d2340', strokeThickness: 6 }).setDepth(950);
    this.tweens.add({ targets: o, y: y - 60, alpha: { from: 1, to: 0 }, duration: 800, ease: 'Quad.easeOut', onComplete: () => o.destroy() });
  }
  shake(power = 0.006, ms = 140) { if (!this.ctx.reduced) this.cameras.main.shake(ms, power); }
  punch(o: Phaser.GameObjects.Components.Transform & Phaser.GameObjects.GameObject, k = 1.2) {
    const s = (o.getData('s') as number | undefined) ?? o.scaleX; o.setData('s', s);
    this.tweens.killTweensOf(o); o.setScale(s * k); this.tweens.add({ targets: o, scale: s, duration: 200, ease: 'Quad.easeOut' });
  }

  // ── 입력 (게임이 진행 중일 때만 전달) ──
  down(fn: (x: number, y: number) => void) { this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { if (this.live) { p.updateWorldPoint(this.cameras.main); fn(p.worldX, p.worldY); } }); }
  move(fn: (x: number, y: number, held: boolean) => void) { this.input.on('pointermove', (p: Phaser.Input.Pointer) => { if (this.live) { p.updateWorldPoint(this.cameras.main); fn(p.worldX, p.worldY, p.isDown); } }); }
  up(fn: (x: number, y: number) => void) {
    const h = (p: Phaser.Input.Pointer) => { if (this.live) { p.updateWorldPoint(this.cameras.main); fn(p.worldX, p.worldY); } };
    this.input.on('pointerup', h); this.input.on('pointerupoutside', h);
  }
  press(fn: (d: Dir) => void) { this.offs.push(this.ctx.input.onPress(d => { if (this.live) fn(d); })); }
  /** raw 키를 누른 순간 */
  onKey(fn: (code: string) => void) { this.offs.push(this.ctx.input.onKey(c => { if (this.live) fn(c); })); }

}

/** 상단이 밝은 둥근 사각형 */
export function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, color: string, gloss = true) {
  if (gloss) { const l = g.createLinearGradient(0, y, 0, y + h); l.addColorStop(0, lighten(color, 0.22)); l.addColorStop(1, color); g.fillStyle = l; } else g.fillStyle = color;
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
}
export function ball(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const l = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  l.addColorStop(0, lighten(color, 0.55)); l.addColorStop(0.55, color); l.addColorStop(1, darken(color, 0.22));
  g.fillStyle = l; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}
/** 게임 공통 얼굴: 점 눈 두 개와 웃는 입 */
export function face(g: CanvasRenderingContext2D, x: number, y: number, s: number, mood: 'smile' | 'open' | 'flat' = 'smile', color = '#1d2340') {
  g.fillStyle = color; g.strokeStyle = color; g.lineWidth = s * 0.09; g.lineCap = 'round';
  for (const k of [-1, 1]) { g.beginPath(); g.ellipse(x + k * s * 0.34, y, s * 0.09, s * 0.13, 0, 0, 7); g.fill(); }
  g.beginPath();
  if (mood === 'open') { g.ellipse(x, y + s * 0.26, s * 0.11, s * 0.13, 0, 0, 7); g.fill(); return; }
  if (mood === 'flat') { g.moveTo(x - s * 0.12, y + s * 0.24); g.lineTo(x + s * 0.12, y + s * 0.24); } else g.arc(x, y + s * 0.13, s * 0.15, 0.25, Math.PI - 0.25);
  g.stroke();
}

export function phaserGame(Main: new () => PScene, W: number, H: number, opts: { matter?: Phaser.Types.Physics.Matter.MatterWorldConfig } = {}): GameFactory {
  return ctx => new Promise(resolve => {
    const box = ctx.mount, dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = () => ({ w: Math.max(1, Math.round(box.clientWidth * dpr)), h: Math.max(1, Math.round(box.clientHeight * dpr)) });
    const make = () => { const s = new Main(); s.ctx = ctx; s.W = W; s.H = H; return s; };
    const z = size();
    const game = new Phaser.Game({
      type: Phaser.WEBGL, parent: box, transparent: true, banner: false, audio: { noAudio: true }, disableContextMenu: true,
      scale: { mode: Phaser.Scale.NONE, width: z.w, height: z.h, zoom: 1 / dpr },
      input: { keyboard: false, activePointers: 4 },
      physics: opts.matter ? { default: 'matter', matter: { autoUpdate: false, ...opts.matter } } : {},
    });
    let scene = make();
    const ro = new ResizeObserver(() => { const s = size(); game.scale.resize(s.w, s.h); if (scene.scene?.isActive() || scene.scene?.isPaused()) scene.fit(); });
    game.events.once(Phaser.Core.Events.READY, () => {
      game.scene.add('main', scene, true); ro.observe(box);
      resolve({
        start() { scene.live = true; scene.begin(); },
        pause() { scene.scene.pause(); },
        resume() { scene.scene.resume(); },
        restart() { ctx.dock.innerHTML = ''; game.scene.remove('main'); scene = make(); game.scene.add('main', scene, true); },
        destroy() { ro.disconnect(); game.destroy(true); },
      });
      (window as unknown as Record<string, unknown>).__scene = () => scene;
    });
  });
}
