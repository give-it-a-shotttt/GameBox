import { PScene, phaserGame, Phaser } from '../../engine/phaser';
import { C } from '../../core/palette';
import { isBulb, level, lit, rot, type Level } from './logic';

class Main extends PScene {
  L!: Level; lv = 1; s = 90; ox = 0; oy = 0; wires: { on: Phaser.GameObjects.Image; off: Phaser.GameObjects.Image; a: number }[] = []; bulbs: ({ on: Phaser.GameObjects.Image; off: Phaser.GameObjects.Image } | null)[] = []; was = new Set<number>(); taps = 0;
  build() {
    this.lv = this.ctx.demo ? 14 : this.ctx.store.get('level', 1); this.ctx.setScore(this.lv); this.L = level(this.lv); const { w, h, cells, src } = this.L;
    this.s = Math.min(120, 660 / w, 760 / h); this.ox = 360 - ((w - 1) * this.s) / 2; this.oy = 510 - ((h - 1) * this.s) / 2; this.bg('#232b41', '#1d3575'); this.txt(360, 60, `${this.lv}단계`, 40, '#ffffff');
    const T = 100, wire = (m: number, c: string, glow: boolean) => this.tex(`w${m}${glow}`, T, T, g => { for (const [lw, col, a] of glow ? [[30, c, 0.25], [16, c, 1], [6, '#ffffff', 0.9]] as const : [[16, c, 1]] as const) { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (const [b, x, y] of [[1, 50, 0], [2, 100, 50], [4, 50, 100], [8, 0, 50]] as const) if (m & b) { g.moveTo(50, 50); g.lineTo(x, y); } g.stroke(); } g.globalAlpha = 1; });
    const bulb = (k: string, c: string, on: boolean) => this.tex(k, T, T, g => { if (on) { const l = g.createRadialGradient(50, 50, 10, 50, 50, 50); l.addColorStop(0, '#ffe9a8'); l.addColorStop(1, 'rgba(255,197,61,0)'); g.fillStyle = l; g.fillRect(0, 0, T, T); } g.fillStyle = c; g.beginPath(); g.arc(50, 46, 24, 0, 7); g.fill(); g.fillStyle = on ? '#ffffff' : '#8a8a96'; g.fillRect(40, 66, 20, 6); g.fillRect(42, 74, 16, 5); if (on) { g.globalAlpha = 0.8; g.beginPath(); g.ellipse(42, 38, 6, 9, 0.5, 0, 7); g.fill(); g.globalAlpha = 1; } });
    bulb('bon', C.gold, true); bulb('boff', '#5c5c66', false);
    this.tex('src', T, T, g => { g.fillStyle = C.coral; g.beginPath(); g.roundRect(20, 20, 60, 60, 18); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(54, 28); g.lineTo(34, 54); g.lineTo(48, 54); g.lineTo(44, 72); g.lineTo(66, 44); g.lineTo(52, 44); g.closePath(); g.fill(); });
    const k = this.s / T; cells.forEach((m, i) => {
      const x = this.ox + (i % w) * this.s, y = this.oy + Math.floor(i / w) * this.s; this.rect(x, y, this.s - 6, this.s - 6, this.s * 0.16, '#ffffff', 0.08);
      wire(m, '#5c6a92', false); wire(m, C.gold, true); this.wires.push({ off: this.img(x, y, `w${m}false`, k), on: this.img(x, y, `w${m}true`, k).setAlpha(0), a: 0 });
      this.bulbs.push(i !== src && isBulb(m) ? { off: this.img(x, y, 'boff', k), on: this.img(x, y, 'bon', k * 1.25).setAlpha(0) } : null); if (i === src) this.img(x, y, 'src', k * 1.05);
    });
    this.light(true); this.down((x, y) => { const a = Math.round((x - this.ox) / this.s), b = Math.round((y - this.oy) / this.s); if (a >= 0 && b >= 0 && a < w && b < h) this.turn(b * w + a); });
  }
  override begin() { this.ctx.sfx.music('calm'); }
  turn(i: number) { const W = this.wires[i]!; this.L.cells[i] = rot(this.L.cells[i]!); W.a += 90; this.taps++; this.ctx.stat('tp', '돌린 횟수', this.taps); this.tweens.add({ targets: [W.on, W.off], angle: W.a, duration: 130, ease: 'Quad.easeOut' }); this.ctx.sfx.tap(); this.light(); }
  light(first = false) {
    const on = lit(this.L); this.wires.forEach((w, i) => { const v = on.has(i) ? 1 : 0; this.tweens.add({ targets: w.on, alpha: v, duration: 150 }); const b = this.bulbs[i]; if (b) { this.tweens.add({ targets: b.on, alpha: v, duration: 150 }); if (v && !this.was.has(i) && !first) { this.burst(b.on.x, b.on.y, C.gold, 8, 180); this.ctx.sfx.pop([...on].filter(k => this.bulbs[k]).length); } } }); this.was = on;
    const n = this.bulbs.filter(Boolean).length; this.ctx.stat('bl', '전구', `${this.bulbs.filter((b, i) => b && on.has(i)).length}/${n}`);
    if (!first && this.live && this.bulbs.every((b, i) => !b || on.has(i))) { if (!this.ctx.demo) this.ctx.store.set('level', this.lv + 1); this.bulbs.forEach((b, i) => b && this.time.delayedCall(i * 12, () => this.burst(b.on.x, b.on.y, i % 2 ? C.gold : C.coral, 12, 300))); this.end({ win: true, title: `${this.lv}단계를 밝혔어요`, primary: '다음 단계' }, 1100); }
  }
  override auto() { if (!this.every(0.12)) return; const on = lit(this.L), c = this.L.cells, bad = c.map((_, i) => i).filter(i => c[i] !== this.L.solved[i]); const i = bad.find(k => on.has(k)) ?? bad[0]; if (i !== undefined) this.turn(i); }
}
export default phaserGame(Main, 720, 940);

