import { PScene, phaserGame, Phaser } from '../../engine/phaser';
import { C, hex, lighten } from '../../core/palette';
import { icon } from '../../core/icons';
import { CAP, canPour, done, level, pour, solve, top, type Tubes } from './logic';

const COL = [C.coral, C.blue, C.gold, C.green, C.violet, C.cyanSoft, C.redDeep, C.mint, C.brown, C.blueDark], TW = 84, UH = 58, TH = UH * CAP + 34;
class Main extends PScene {
  s: Tubes = []; hist: Tubes[] = []; tubes: { box: Phaser.GameObjects.Container; g: Phaser.GameObjects.Graphics; x: number; y: number }[] = []; sel = -1; lv = 1; plan: [number, number][] = [];
  build() {
    this.lv = this.ctx.demo ? 13 : this.ctx.store.get('level', 1); this.ctx.setScore(this.lv); this.s = level(this.lv); this.plan = this.ctx.demo ? solve(this.s) ?? [] : [];
    this.bg('#fff4f2', '#ffbcac'); this.txt(360, 70, `${this.lv}단계`, 40, C.coralDeep);
    const n = this.s.length, rows = n > 5 ? 2 : 1, per = Math.ceil(n / rows), gap = Math.min(130, 660 / per);
    this.s.forEach((_, i) => {
      const r = Math.floor(i / per), inRow = r === rows - 1 ? n - per * (rows - 1) : per, x = 360 + ((i % per) - (inRow - 1) / 2) * gap, y = rows === 1 ? 470 : 310 + r * 370;
      const g = this.add.graphics(), glass = this.add.graphics();
      glass.fillStyle(0xffffff, 0.35).fillRoundedRect(-TW / 2, -TH / 2, TW, TH, { tl: 10, tr: 10, bl: 38, br: 38 }); const front = this.add.graphics();
      front.lineStyle(6, 0xffffff, 1).strokeRoundedRect(-TW / 2, -TH / 2, TW, TH, { tl: 10, tr: 10, bl: 38, br: 38 }).fillStyle(0xffffff, 0.35).fillRoundedRect(-TW / 2 + 12, -TH / 2 + 24, 9, TH - 80, 5).fillStyle(0xffffff, 1).fillRoundedRect(-TW / 2 - 7, -TH / 2 - 6, TW + 14, 16, 8);
      this.tubes.push({ box: this.add.container(x, y, [glass, g, front]), g, x, y }); this.paint(i);
    });
    this.down((x, y) => { const i = this.tubes.findIndex(t => Math.abs(t.x - x) < gap / 2 && Math.abs(t.y - y) < TH / 2 + 40); if (i >= 0) this.tap(i); });
    this.ctx.dock.innerHTML = `<div class="items"><button class="btn m secondary" data-a="u">${icon('undo', 20)}되돌리기</button><button class="btn m secondary" data-a="r">${icon('refresh', 20)}처음부터</button></div>`;
    this.ctx.dock.onclick = e => { const a = (e.target as HTMLElement).closest<HTMLElement>('[data-a]')?.dataset.a; if (!a || !this.live || !this.hist.length) return; this.s = a === 'u' ? this.hist.pop()! : this.hist[0]!; if (a === 'r') this.hist = []; this.pickUp(-1); this.s.forEach((_, i) => this.paint(i)); this.ctx.sfx.tap(); };
  }
  override begin() { this.ctx.sfx.music('calm'); }
  paint(i: number) {
    const g = this.tubes[i]!.g.clear(), t = this.s[i]!;
    t.forEach((c, k) => { const y = TH / 2 - 8 - (k + 1) * UH; g.fillStyle(hex(COL[c]!)); if (k === 0) g.fillRoundedRect(-TW / 2 + 6, y, TW - 12, UH + 1, { tl: 0, tr: 0, bl: 32, br: 32 }); else g.fillRect(-TW / 2 + 6, y, TW - 12, UH + 1); if (k === t.length - 1) g.fillStyle(hex(lighten(COL[c]!, 0.35))).fillEllipse(0, y, TW - 12, 14); });
  }
  pickUp(i: number) { this.tubes.forEach((t, k) => { this.tweens.killTweensOf(t.box); this.tweens.add({ targets: t.box, x: t.x, y: t.y - (k === i ? 34 : 0), angle: 0, duration: 140, ease: 'Quad.easeOut' }); }); this.sel = i; }
  tap(i: number) {
    if (this.sel < 0) { if (this.s[i]!.length) { this.pickUp(i); this.ctx.sfx.tap(); } return; }
    if (this.sel === i) { this.pickUp(-1); return; }
    const a = this.sel, A = this.s[a]!, B = this.s[i]!;
    if (!canPour(A, B)) { if (B.length) this.pickUp(i); else this.pickUp(-1); this.ctx.sfx.bad(); return; }
    this.hist.push(this.s); const c = top(A)!; this.s = pour(this.s, a, i); this.sel = -1;
    const f = this.tubes[a]!, t = this.tubes[i]!, dir = t.x >= f.x ? 1 : -1; this.children.bringToTop(f.box); this.tweens.killTweensOf(f.box);
    this.tweens.add({ targets: f.box, x: t.x - dir * 110, y: t.y - TH / 2 - 70, angle: dir * 62, duration: 180, ease: 'Quad.easeOut', onComplete: () => {
      this.ctx.sfx.whoosh(); this.paint(a); this.paint(i); this.burst(t.x, t.y - 60, COL[c]!, 8, 160); const T = this.s[i]!;
      if (T.length === CAP && T.every(k => k === T[0])) { this.ctx.sfx.pop(4); this.burst(t.x, t.y - TH / 2, COL[c]!, 22, 340); this.punch(t.box, 1.08); }
      this.pickUp(this.sel);
      if (done(this.s)) { if (!this.ctx.demo) this.ctx.store.set('level', this.lv + 1); this.tubes.forEach((q, k) => this.time.delayedCall(k * 60, () => this.burst(q.x, q.y - 100, COL[k % 10]!, 14, 320))); this.end({ win: true, title: `${this.lv}단계를 정리했어요`, primary: '다음 단계' }, 1000); }
    } });
  }
  override auto() { if (!this.every(0.45)) return; const m = this.plan[0]; if (!m) return; if (this.sel < 0) this.tap(m[0]); else { this.plan.shift(); this.tap(m[1]); } }
}
export default phaserGame(Main, 720, 940);
