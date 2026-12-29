import { PScene, phaserGame, Phaser } from '../../engine/phaser';
import { C, hex, lighten, darken } from '../../core/palette';
import { H, KINDS, W, fresh, hint, kind, near, runs, spread, swap, target, type G } from './logic';

const S = 94, BX = 31, BY = 150, COL = [C.coral, C.blue, C.gold, C.green, C.violet, C.cyanSoft];
type Gem = Phaser.GameObjects.Container & { v: number };
const wait = (s: Phaser.Scene, ms: number) => new Promise<void>(r => s.time.delayedCall(ms, r));
class Main extends PScene {
  g: G = []; gems: (Gem | null)[] = []; busy = false; from = -1; sel = -1; ring!: Phaser.GameObjects.Graphics; moves = 20; stage = 1; bar!: Phaser.GameObjects.Graphics; goal!: Phaser.GameObjects.Text; idle = 0;
  xy(i: number) { return { x: BX + (i % W) * S + S / 2, y: BY + Math.floor(i / W) * S + S / 2 }; }
  build() {
    this.bg('#f3edfb', '#c5aefa');
    for (let k = 0; k < KINDS; k++) this.tex(`gem${k}`, S, S, g => this.gem(g, k));
    this.tex('gem99', S, S, g => { const c = g.createConicGradient(0, S / 2, S / 2); COL.concat(COL[0]!).forEach((x, i) => c.addColorStop(i / 6, x)); g.fillStyle = c; g.beginPath(); g.arc(S / 2, S / 2, 36, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(S / 2, S / 2, 13, 0, 7); g.fill(); });
    this.tex('ln', S, S, g => { g.strokeStyle = '#fff'; g.lineWidth = 7; for (const y of [36, 58]) { g.beginPath(); g.moveTo(26, y); g.lineTo(68, y); g.stroke(); } });
    this.rect(360, BY + (H * S) / 2, W * S + 24, H * S + 24, 30, C.violetDeep, 0.55);
    const b = this.add.graphics(); for (let i = 0; i < W * H; i++) { const p = this.xy(i); b.fillStyle(0xffffff, (i % W + Math.floor(i / W)) % 2 ? 0.1 : 0.18).fillRoundedRect(p.x - 45, p.y - 45, 90, 90, 18); }
    this.bar = this.add.graphics(); this.goal = this.txt(360, 54, '', 28, C.violetDeep); this.ring = this.add.graphics().setDepth(5);
    this.g = fresh(Math.random); this.gems = this.g.map((v, i) => this.make_(i, v)); this.hud();
    this.down((x, y) => { const i = this.cell(x, y); this.idle = 0; if (this.busy || i < 0) return; if (this.sel >= 0 && near(this.sel, i)) { const a = this.sel; this.pick(-1); void this.trySwap(a, i); return; } this.from = i; this.pick(i); this.ctx.sfx.tap(); });
    this.move((x, y, h) => { if (!h || this.from < 0 || this.busy) return; const p = this.xy(this.from), dx = x - p.x, dy = y - p.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < S * 0.55) return; const a = this.from, b2 = Math.abs(dx) > Math.abs(dy) ? a + Math.sign(dx) : a + W * Math.sign(dy); this.from = -1; this.pick(-1); if (b2 >= 0 && b2 < W * H && near(a, b2)) void this.trySwap(a, b2); });
    this.up(() => { this.from = -1; });
  }
  override begin() { this.ctx.sfx.music('bright'); }
  gem(g: CanvasRenderingContext2D, k: number) {
    const c = COL[k]!, m = S / 2, sides = [5, 4, 6, 3, 8, 0][k]!, R = [37, 38, 37, 41, 37, 34][k]!, poly = (r: number) => { g.beginPath(); if (!sides) g.ellipse(m, m, r * 0.9, r * 1.06, 0, 0, 7); else { const o = k === 1 || k === 4 ? Math.PI / sides : 0; for (let i = 0; i < sides; i++) { const a = (i * Math.PI * 2) / sides - Math.PI / 2 + (k === 1 ? 0 : o); g.lineTo(m + Math.cos(a) * r, m + (k === 3 ? 6 : 0) + Math.sin(a) * r); } g.closePath(); } };
    g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = darken(c, 0.25); g.fillStyle = c; poly(R - 5); g.stroke(); g.fill(); g.fillStyle = lighten(c, 0.35); poly(R * 0.62); g.fill(); g.globalAlpha = 0.75; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(m - 11, m - 15, 9, 5, -0.6, 0, 7); g.fill(); g.globalAlpha = 1;
  }
  make_(i: number, v: number): Gem { const p = this.xy(i), c = this.add.container(p.x, p.y, [this.img(0, 0, v === 99 ? 'gem99' : `gem${kind(v)}`)]) as Gem; if (v >= 10 && v < 99) c.add(this.img(0, 0, 'ln').setAngle(v >= 20 ? 90 : 0)); c.v = v; return c; }
  cell(x: number, y: number) { const a = Math.floor((x - BX) / S), b = Math.floor((y - BY) / S); return a >= 0 && a < W && b >= 0 && b < H ? b * W + a : -1; }
  pick(i: number) { this.sel = i; this.ring.clear(); if (i >= 0) { const p = this.xy(i); this.ring.lineStyle(6, 0xffffff).strokeRoundedRect(p.x - 45, p.y - 45, 90, 90, 18); } }
  hud() {
    const lo = this.stage > 1 ? target(this.stage - 1) : 0, hi = target(this.stage), k = Phaser.Math.Clamp((this.ctx.score - lo) / (hi - lo), 0, 1);
    this.bar.clear().fillStyle(0xffffff, 0.6).fillRoundedRect(60, 88, 600, 20, 10).fillStyle(hex(C.violet)).fillRoundedRect(60, 88, Math.max(20, 600 * k), 20, 10); this.goal.setText(`${this.stage}단계 목표 ${hi.toLocaleString()}점`); this.ctx.stat('mv', '남은 이동', this.moves);
  }
  async trySwap(a: number, b: number) {
    this.busy = true; const A = this.gems[a]!, B = this.gems[b]!; this.tweens.add({ targets: A, ...this.xy(b), duration: 140 }); this.tweens.add({ targets: B, ...this.xy(a), duration: 140 }); this.ctx.sfx.whoosh(); await wait(this, 150);
    const n = swap(this.g, a, b), rb = n[a] === 99 ? a : n[b] === 99 ? b : -1;
    if (rb < 0 && !runs(n).length) { this.tweens.add({ targets: A, ...this.xy(a), duration: 140 }); this.tweens.add({ targets: B, ...this.xy(b), duration: 140 }); this.ctx.sfx.bad(); await wait(this, 150); this.busy = false; return; }
    this.g = n; this.gems[a] = B; this.gems[b] = A; this.moves--; this.hud(); await this.resolve(b, a, rb >= 0 ? spread(n, [rb], kind(n[rb === a ? b : a]!)) : null); this.busy = false;
  }
  async resolve(p1: number, p2: number, first: Set<number> | null) {
    for (let chain = 1; ; chain++) {
      const rs = first ? [] : runs(this.g); if (!first && !rs.length) break;
      const born = new Map<number, number>(); for (const r of rs) if (r.length >= 4) { const at = r.includes(p1) ? p1 : r.includes(p2) ? p2 : r[1]!; born.set(at, r.length >= 5 ? 99 : kind(this.g[at]!) + (r[1]! - r[0]! === 1 ? 10 : 20)); }
      const dead = first ?? spread(this.g, rs.flat()); first = null; const pts = dead.size * 10 * chain; this.ctx.addScore(pts); this.ctx.sfx.pop(chain + (dead.size > 5 ? 2 : 0)); if (dead.size > 7) { this.shake(0.007); this.ctx.sfx.boom(); }
      let cx = 0, cy = 0; for (const i of dead) { const p = this.xy(i), o = this.gems[i]!; cx += p.x; cy += p.y; this.burst(p.x, p.y, COL[Math.max(0, kind(o.v))]!, 5); this.tweens.add({ targets: o, scale: 0, duration: 130, onComplete: () => o.destroy() }); this.gems[i] = null; this.g[i] = -1; }
      this.float(cx / dead.size, cy / dead.size, chain > 1 ? `+${pts} 연쇄 ${chain}` : `+${pts}`, '#ffffff', 38);
      for (const [i, v] of born) { this.g[i] = v; const o = this.gems[i] = this.make_(i, v); this.punch(o, 1.5); } this.hud(); await wait(this, 150);
      let far = 0; for (let x = 0; x < W; x++) { let w = H - 1; for (let y = H - 1; y >= 0; y--) { const i = y * W + x; if (this.g[i]! < 0) continue; const t = w-- * W + x; if (t !== i) { this.g[t] = this.g[i]!; this.g[i] = -1; this.gems[t] = this.gems[i]!; this.gems[i] = null; far = Math.max(far, (t - i) / W); this.tweens.add({ targets: this.gems[t], y: this.xy(t).y, duration: 90 + 50 * ((t - i) / W), ease: 'Quad.easeIn' }); } }
        for (let y = w; y >= 0; y--) { const t = y * W + x, v = Math.floor(Math.random() * KINDS); this.g[t] = v; const o = this.gems[t] = this.make_(t, v), Y = o.y; o.y = Y - (w + 1) * S - 20; o.setAlpha(0); far = Math.max(far, w + 1); this.tweens.add({ targets: o, y: Y, alpha: 1, duration: 90 + 50 * (w + 1), ease: 'Quad.easeIn' }); } }
      await wait(this, 110 + 50 * far);
    }
    while (this.ctx.score >= target(this.stage)) { this.stage++; this.moves += 10; this.ctx.toast(`${this.stage}단계예요. 이동 10번을 더 드려요`); this.ctx.sfx.win(); this.hud(); }
    if (this.moves <= 0) { this.end({ title: `${this.stage}단계까지 갔어요` }); return; }
    if (!hint(this.g)) { this.ctx.toast('바꿀 곳이 없어 새로 섞었어요'); this.gems.forEach(o => o?.destroy()); this.g = fresh(Math.random); this.gems = this.g.map((v, i) => this.make_(i, v)); }
  }
  override tick(dt: number) { this.idle = this.busy ? 0 : this.idle + dt; if (this.idle > 6) { this.idle = 2; const h = hint(this.g); h?.forEach(i => this.gems[i] && this.punch(this.gems[i]!, 1.15)); } }
  override auto() { if (this.every(0.5) && !this.busy) { const h = hint(this.g); if (h) void this.trySwap(...h); } }
}
export default phaserGame(Main, 720, 930);
