import { PScene, phaserGame, Phaser, face, roundRect } from '../../engine/phaser';
import { C, darken, hex } from '../../core/palette';
import { icon } from '../../core/icons';
import { isNext, level, type Level } from './logic';

class Main extends PScene {
  L!: Level; lv = 1; s = 90; ox = 0; oy = 0; p: number[] = []; g!: Phaser.GameObjects.Graphics; fox!: Phaser.GameObjects.Image; tiles = new Map<number, Phaser.GameObjects.Image>(); hold = false;
  build() {
    this.lv = this.ctx.demo ? 12 : this.ctx.store.get('level', 1); this.ctx.setScore(this.lv); this.L = level(this.lv); const { w, h, path, open } = this.L;
    this.s = Math.min(120, 640 / w, 740 / h); this.ox = 360 - ((w - 1) * this.s) / 2; this.oy = 500 - ((h - 1) * this.s) / 2; this.bg('#fff1e5', '#ffb074'); this.txt(360, 60, `${this.lv}단계`, 40, C.orangeDeep); const T = 100, k = this.s / T;
    this.tex('grass', T, T, g => { roundRect(g, 4, 8, 92, 90, 22, darken(C.cream, 0.18), false); roundRect(g, 4, 4, 92, 88, 22, '#ffffff'); });
    this.tex('path', T, T, g => { roundRect(g, 4, 8, 92, 90, 22, C.coralDeep, false); roundRect(g, 4, 4, 92, 88, 22, C.coral); });
    this.tex('bush', T, T, g => { for (const [x, y, r] of [[32, 58, 24], [66, 60, 24], [50, 40, 26]] as const) { g.fillStyle = C.green; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = C.mint; for (const [x, y] of [[40, 34], [62, 50], [30, 56]] as const) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
    this.tex('fox', T, T, g => { g.fillStyle = C.orangeDeep; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(50 + d * 34, 6); g.lineTo(50 + d * 38, 46); g.lineTo(50 + d * 8, 28); g.closePath(); g.fill(); } g.fillStyle = C.coral; g.beginPath(); g.ellipse(50, 54, 40, 36, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(50, 72, 30, 19, 0, 0, 7); g.fill(); face(g, 50, 52, 44); g.fillStyle = C.ink; g.beginPath(); g.ellipse(50, 63, 5, 4, 0, 0, 7); g.fill(); });
    for (let i = 0; i < w * h; i++) { const q = this.xy(i); if (open.has(i)) this.tiles.set(i, this.img(q.x, q.y, 'grass', k)); else this.img(q.x, q.y, 'bush', k * 0.9); }
    this.g = this.add.graphics(); this.p = [path[0]!]; const q = this.xy(this.p[0]!); this.fox = this.img(q.x, q.y, 'fox', k * 0.95).setDepth(10); this.paint();
    this.down((x, y) => { this.hold = true; this.at(x, y); }); this.move((x, y, h2) => { if (h2 && this.hold) this.at(x, y); }); this.up(() => { this.hold = false; });
    this.press(d => { const e = this.p[this.p.length - 1]!, n = d === 'left' ? e - 1 : d === 'right' ? e + 1 : d === 'up' ? e - w : d === 'down' ? e + w : -9; if (n !== -9) this.go(n); });
    this.ctx.dock.innerHTML = `<div class="items"><button class="btn m secondary">${icon('refresh', 20)}처음부터</button></div>`; this.ctx.dock.onclick = e => { if ((e.target as HTMLElement).closest('button') && this.live) { this.p.length = 1; this.paint(); this.ctx.sfx.tap(); } };
  }
  override begin() { this.ctx.sfx.music('bouncy'); }
  xy(i: number) { return { x: this.ox + (i % this.L.w) * this.s, y: this.oy + Math.floor(i / this.L.w) * this.s }; }
  at(x: number, y: number) { const a = Math.round((x - this.ox) / this.s), b = Math.round((y - this.oy) / this.s); if (a >= 0 && b >= 0 && a < this.L.w && b < this.L.h) this.go(b * this.L.w + a); }
  go(i: number) {
    if (!this.L.open.has(i)) return; const k = this.p.indexOf(i); if (k >= 0) { if (k < this.p.length - 1) { this.p.length = k + 1; this.ctx.sfx.whoosh(); this.paint(); } return; }
    if (!isNext(this.p[this.p.length - 1]!, i, this.L.w)) return; this.p.push(i); this.ctx.sfx.pop(Math.floor(this.p.length / 2)); this.paint(); this.punch(this.tiles.get(i)!, 1.1);
    if (this.p.length === this.L.open.size) { if (!this.ctx.demo) this.ctx.store.set('level', this.lv + 1); this.p.forEach((c, n) => this.time.delayedCall(n * 18, () => { const q = this.xy(c); this.burst(q.x, q.y, n % 2 ? C.gold : C.coral, 6, 240); })); this.end({ win: true, title: `${this.lv}단계를 이었어요`, primary: '다음 단계' }, 1100); }
  }
  paint() {
    this.tiles.forEach((t, i) => t.setTexture(this.p.includes(i) ? 'path' : 'grass')); this.g.clear().lineStyle(this.s * 0.2, hex(C.goldSoft)); const P = this.p.map(i => this.xy(i));
    this.g.fillStyle(hex(C.goldSoft)); P.forEach((q, i) => { this.g.fillCircle(q.x, q.y, this.s * 0.1); if (i) this.g.lineBetween(P[i - 1]!.x, P[i - 1]!.y, q.x, q.y); }); const e = P[P.length - 1]!; this.tweens.add({ targets: this.fox, x: e.x, y: e.y, duration: 80 }); this.ctx.stat('lf', '남은 칸', this.L.open.size - this.p.length);
  }
  override auto() { if (this.every(0.2)) { const n = this.L.path[this.p.length]; if (n !== undefined) this.go(n); } }
}
export default phaserGame(Main, 720, 920);
