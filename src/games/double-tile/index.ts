import { PScene, phaserGame, Phaser, roundRect, NUM } from '../../engine/phaser';
import { C, darken } from '../../core/palette';
import { icon } from '../../core/icons';
import { add, slide, stuck, type D, type Grid } from './logic';

const S = 156, BX = 48, BY = 190, COL = ['', C.goldSoft, C.gold, C.orange, C.coral, C.red, C.violetSoft, C.violet, C.sky, C.blue, C.green, C.goldDeep, C.blueDark, C.dark];
type Tile = Phaser.GameObjects.Container;
class Main extends PScene {
  g: Grid = Array(16).fill(0); tiles: (Tile | null)[] = Array(16).fill(null); busy = false; hist: { g: Grid; s: number }[] = []; undo = 3; from: { x: number; y: number } | null = null; top = 1; next: D | null = null;
  pos(i: number) { return { x: BX + (i % 4) * S + S / 2, y: BY + (i >> 2) * S + S / 2 }; }
  build() {
    this.bg('#fff8e6', '#f0d080');
    for (let i = 1; i < COL.length; i++) this.tex(`t${i}`, S, S, g => { roundRect(g, 7, 9, S - 14, S - 16, 28, darken(COL[i]!, 0.25), false); roundRect(g, 7, 7, S - 14, S - 22, 28, COL[i]!); });
    this.rect(360, BY + 312, 648, 648, 36, C.orangeDeep, 0.28); for (let i = 0; i < 16; i++) { const p = this.pos(i); this.rect(p.x, p.y, S - 16, S - 16, 26, '#ffffff', 0.4); }
    this.txt(360, 74, '같은 숫자를 모아 2048을 넘겨 봐요', 28, C.orangeDeep);
    if (this.ctx.demo) [5, 4, 3, 1, 6, 5, 2, 0, 7, 3, 1, 0, 9, 8, 0, 0].forEach((v, i) => { if (v) { this.g[i] = v; this.make_(i, v); } }); else { this.spawn(); this.spawn(); }
    this.down((x, y) => { this.from = { x, y }; });
    const mv = (x: number, y: number) => { if (!this.from) return; const dx = x - this.from.x, dy = y - this.from.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 44) return; this.from = null; this.go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); };
    this.move((x, y) => mv(x, y)); this.up(() => { this.from = null; });
    this.press(d => { if (d !== 'action' && d !== 'action2') this.go(d); }); this.bar();
  }
  override begin() { this.ctx.sfx.music('calm'); }
  bar() {
    this.ctx.dock.innerHTML = `<div class="items"><button class="btn m secondary" ${this.undo && this.hist.length ? '' : 'disabled'}>${icon('undo', 20)}되돌리기 ${this.undo}회</button></div>`;
    this.ctx.dock.onclick = e => { if (!(e.target as HTMLElement).closest('button') || !this.live || this.busy) return; const h = this.hist.pop(); if (!h || !this.undo) return; this.undo--; this.g = h.g; this.ctx.setScore(h.s); this.tiles.forEach(t => t?.destroy()); this.tiles = this.g.map((v, i) => (v ? this.make_(i, v) : null)); this.bar(); };
  }
  make_(i: number, v: number) { const p = this.pos(i), n = 2 ** v, c = this.add.container(p.x, p.y, [this.img(0, 0, `t${Math.min(v, 13)}`), this.txt(0, -6, String(n), n > 999 ? 46 : n > 99 ? 56 : 66, v < 4 ? '#5a3a1e' : '#ffffff', { fontFamily: NUM, fontStyle: '700' })]); this.tiles[i] = c; return c; }
  spawn() { const i = add(this.g, Math.random); if (i < 0) return; const t = this.make_(i, this.g[i]!); t.setScale(0); this.tweens.add({ targets: t, scale: 1, duration: 150, ease: 'Quad.easeOut' }); }
  go(d: D) {
    if (this.busy) { this.next = d; return; } const r = slide(this.g, d); if (!r.changed) return;
    this.busy = true; this.hist.push({ g: this.g, s: this.ctx.score }); if (this.hist.length > 6) this.hist.shift();
    const old = this.tiles; this.tiles = Array(16).fill(null); const gone: Tile[] = []; this.ctx.sfx.whoosh();
    for (const m of r.moves) { const t = old[m.from]!; if (m.merged) gone.push(t); else this.tiles[m.to] = t; this.tweens.add({ targets: t, ...this.pos(m.to), duration: 100, ease: 'Quad.easeOut' }); }
    this.g = r.grid;
    this.time.delayedCall(105, () => {
      gone.forEach(t => t.destroy()); let hi = 0;
      for (const m of r.moves) if (m.merged) { this.tiles[m.to]!.destroy(); const v = this.g[m.to]!, t = this.make_(m.to, v), p = this.pos(m.to); this.punch(t, 1.18); this.burst(p.x, p.y, '#ffffff', 3 + v, 330, 0.7); hi = Math.max(hi, v); }
      if (r.gain) { this.ctx.addScore(r.gain); this.ctx.sfx.pop(hi); this.float(360, BY - 20, `+${r.gain}`, '#ffffff', 40); }
      const mx = Math.max(...this.g); if (mx > this.top) { if (mx >= 7 && this.top > 1) this.ctx.toast(`${2 ** mx} 타일을 만들었어요`); this.top = mx; }
      this.spawn(); this.busy = false; this.bar(); if (stuck(this.g)) this.end({ title: '더 움직일 수 없어요' }, 900); else if (this.next) { const n = this.next; this.next = null; this.go(n); }
    });
  }
  rate(g: Grid, n: number): number {
    let b = -1e6;
    for (const d of ['left', 'down', 'right', 'up'] as D[]) { const r = slide(g, d); if (!r.changed) continue; let v = r.gain; if (n) v += this.rate(r.grid, n - 1) * 0.9; else { const w = [8, 9, 10, 11, 7, 6, 5, 4, 0, 1, 2, 3]; r.grid.forEach((x, i) => { v += x ? 0 : 60; v += 2 ** x * (i > 11 ? 0.9 - (i - 12) * 0.15 : 0.02 * (w[i] ?? 0)); }); } b = Math.max(b, v); }
    return b;
  }
  override auto() { if (!this.every(0.28) || this.busy) return; let best: D | null = null, bv = -1e9; for (const d of ['left', 'down', 'right', 'up'] as D[]) { const r = slide(this.g, d); if (!r.changed) continue; const v = r.gain + this.rate(r.grid, 2); if (v > bv) { bv = v; best = d; } } if (best) this.go(best); }
}
export default phaserGame(Main, 720, 900);
