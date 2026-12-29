import { PScene, phaserGame, Phaser, roundRect } from '../../engine/phaser';
import { C, hex, darken } from '../../core/palette';
import { N, SHAPES, canPlace, clear, deal, fullLines, place, spots, type Shape } from './logic';

const S = 80, BX = 40, BY = 110, TY = 930, COLORS = [C.coral, C.blue, C.gold, C.violet, C.green, C.cyan];
interface Piece { s: Shape; c: number; box: Phaser.GameObjects.Container; hx: number; w: number; h: number }

class Main extends PScene {
  b: number[] = Array(N * N).fill(0); cells: Phaser.GameObjects.Image[] = []; tray: (Piece | null)[] = []; drag: Piece | null = null; ghost: Phaser.GameObjects.Image[] = [];
  at: [number, number] | null = null; combo = 0; lift = 0;
  build() {
    this.bg('#e8f5ec', '#bfe3cb');
    COLORS.forEach((c, i) => this.tex(`bl${i + 1}`, S, S, g => {
      roundRect(g, 3, 3, S - 6, S - 6, 16, darken(c, 0.22), false); roundRect(g, 3, 3, S - 6, S - 12, 16, c);
      g.globalAlpha = 0.5; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(24, 18, 11, 5, -0.4, 0, 7); g.fill();
    }));
    this.tex('leaf', 60, 60, g => { for (let k = 0; k < 5; k++) { g.fillStyle = '#ffffff'; g.beginPath(); const a = (k * Math.PI * 2) / 5 - Math.PI / 2; g.ellipse(30 + Math.cos(a) * 13, 30 + Math.sin(a) * 13, 11, 9, a, 0, 7); g.fill(); } g.fillStyle = C.gold; g.beginPath(); g.arc(30, 30, 8, 0, 7); g.fill(); });
    this.rect(360, BY + 320, 672, 672, 28, C.greenDeep, 0.9);
    const g = this.add.graphics(); for (let i = 0; i < 64; i++) g.fillStyle(0xffffff, (i + (i >> 3)) % 2 ? 0.13 : 0.18).fillRoundedRect(BX + (i % 8) * S + 3, BY + (i >> 3) * S + 3, S - 6, S - 6, 14);
    for (let i = 0; i < 64; i++) this.cells.push(this.img(BX + (i % 8) * S + 40, BY + (i >> 3) * S + 40, 'bl1').setVisible(false));
    for (let i = 0; i < 9; i++) this.ghost.push(this.img(0, 0, 'bl1').setAlpha(0.4).setVisible(false));
    this.refill();
    this.down((x, y) => {
      if (y < BY + 660) return; const i = Phaser.Math.Clamp(Math.floor((x - 20) / 227), 0, 2), p = this.tray[i]; if (!p) return;
      this.drag = p; this.lift = p.h * S * 0.5 + 70; this.children.bringToTop(p.box); this.tweens.killTweensOf(p.box); p.box.setScale(1).setPosition(x, y - this.lift); this.ctx.sfx.tap(); this.hover();
    });
    this.move((x, y) => { if (this.drag) { this.drag.box.setPosition(x, y - this.lift); this.hover(); } });
    this.up(() => this.release());
  }
  override begin() { this.ctx.sfx.music('calm'); }
  refill() {
    this.tray = deal(this.b, Math.random).map((s, i) => {
      const w = Math.max(...s.map(p => p[0])) + 1, h = Math.max(...s.map(p => p[1])) + 1, c = 1 + (SHAPES.indexOf(s) * 5 + i) % 6, hx = 133 + i * 227;
      const box = this.add.container(hx, TY + 40, s.map(([x, y]) => this.img((x - (w - 1) / 2) * S, (y - (h - 1) / 2) * S, `bl${c}`)));
      box.setScale(0); this.tweens.add({ targets: box, scale: 0.5, y: TY, duration: 220, delay: i * 60, ease: 'Quad.easeOut' });
      return { s, c, box, hx, w, h };
    }); this.dim();
  }
  dim() { this.tray.forEach(p => p?.box.setAlpha(spots(this.b, p.s).length ? 1 : 0.35)); }
  hover() {
    const p = this.drag!; const x = Math.round((p.box.x - ((p.w - 1) / 2) * S - 40 - BX) / S), y = Math.round((p.box.y - ((p.h - 1) / 2) * S - 40 - BY) / S);
    this.at = canPlace(this.b, p.s, x, y) ? [x, y] : null; this.ghost.forEach(g => g.setVisible(false)); this.cells.forEach((c, i) => c.setTexture(`bl${this.b[i] || 1}`));
    if (!this.at) return;
    p.s.forEach(([dx, dy], i) => this.ghost[i]!.setTexture(`bl${p.c}`).setPosition(BX + (x + dx) * S + 40, BY + (y + dy) * S + 40).setVisible(true));
    for (const k of fullLines(place(this.b, p.s, x, y, p.c)).cells) if (this.b[k]) this.cells[k]!.setTexture(`bl${p.c}`);
  }
  release() {
    const p = this.drag; if (!p) return; this.drag = null; this.ghost.forEach(g => g.setVisible(false));
    if (!this.at) { this.cells.forEach((c, i) => c.setTexture(`bl${this.b[i] || 1}`)); this.tweens.add({ targets: p.box, x: p.hx, y: TY, scale: 0.5, duration: 180, ease: 'Quad.easeOut' }); return; }
    this.put(p, this.at[0], this.at[1]);
  }
  put(p: Piece, x: number, y: number) {
    this.b = place(this.b, p.s, x, y, p.c); p.box.destroy(); this.tray[this.tray.indexOf(p)] = null; this.ctx.addScore(p.s.length); this.ctx.sfx.hit(); this.paint();
    p.s.forEach(([dx, dy]) => this.punch(this.cells[(y + dy) * N + x + dx]!, 1.12));
    const f = fullLines(this.b), n = f.rows.length + f.cols.length;
    if (n) {
      this.combo++; const pts = n * n * 10 * this.combo; this.ctx.addScore(pts);
      const cx = BX + (x + p.w / 2) * S, cy = BY + (y + p.h / 2) * S; this.float(cx, cy, `+${pts}`, '#ffffff', 48); if (this.combo > 1) this.float(cx, cy + 54, `연속 ${this.combo}`, C.goldSoft, 32);
      f.cells.forEach((k, i) => { const X = BX + (k % 8) * S + 40, Y = BY + (k >> 3) * S + 40, fl = this.img(X, Y, 'leaf').setTint(hex([C.coralSoft, C.white, C.goldSoft, C.violetSoft][k % 4]!)).setDepth(500).setScale(0); this.tweens.add({ targets: fl, scale: 0.75, angle: 120, y: Y - 40, alpha: { from: 1, to: 0 }, delay: (i % 8) * 25, duration: 650, onComplete: () => fl.destroy() }); if (i % 3 === 0) this.burst(X, Y, COLORS[(this.b[k]! || 1) - 1]!, 5); });
      this.b = clear(this.b, f.cells); this.time.delayedCall(90, () => this.paint()); this.ctx.sfx.pop(this.combo + n); this.shake(0.003 * n);
    } else this.combo = 0;
    if (this.tray.every(t => !t)) this.refill(); else this.dim();
    if (!this.tray.some(t => t && spots(this.b, t.s).length)) this.end({ title: '놓을 자리가 없어요' }, 900);
  }
  paint() { this.cells.forEach((c, i) => c.setVisible(!!this.b[i]).setTexture(`bl${this.b[i] || 1}`)); }
  override auto() {
    if (!this.every(0.7)) return; let best: [Piece, number, number, number] | null = null;
    for (const p of this.tray) if (p) for (const [x, y] of spots(this.b, p.s)) { const nb = place(this.b, p.s, x, y, 1), f = fullLines(nb); let v = f.cells.length * 10 + p.s.length; const c = clear(nb, f.cells); for (let i = 0; i < 64; i++) if (!c[i]) { const X = i % 8, Y = i >> 3; if ((X === 0 || c[i - 1]) && (X === 7 || c[i + 1])) v -= 2; if ((Y === 0 || c[i - 8]) && (Y === 7 || c[i + 8])) v -= 2; } if (!best || v > best[3]) best = [p, x, y, v]; }
    if (best) this.put(best[0], best[1], best[2]);
  }
}
export default phaserGame(Main, 720, 1060);
