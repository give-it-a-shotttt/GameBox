import { PScene, phaserGame, Phaser, face } from '../../engine/phaser';
import { C, darken, lighten } from '../../core/palette';

const CX = 360, CY = 380, R = 150, wrap = Phaser.Math.Angle.Wrap;
type St = { o: Phaser.GameObjects.Image; a: number; k: 'arrow' | 'star' };
class Main extends PScene {
  wheel!: Phaser.GameObjects.Container; disc!: Phaser.GameObjects.Image; rot = 0; on: St[] = []; left = 0; stage = 0; fly: Phaser.GameObjects.Image | null = null; hold!: Phaser.GameObjects.Image; pips: Phaser.GameObjects.Image[] = []; pat = 0; ready = false; lbl!: Phaser.GameObjects.Text; spd = 0; queued = false;
  build() {
    this.bg('#fff1e5', '#fbd3b0');
    ([['log', C.brown, false], ['boss0', C.violet, true], ['boss1', C.coral, true], ['boss2', C.blue, true]] as const).forEach(([k, c, f]) => this.tex(k, 320, 320, g => { g.fillStyle = darken(c, 0.35); g.beginPath(); g.arc(160, 160, R + 6, 0, 7); g.fill(); [[R - 6, f ? lighten(c, 0.2) : '#d9985a'], [R - 34, f ? lighten(c, 0.35) : '#efbd84'], [R - 62, f ? lighten(c, 0.2) : '#d9985a'], [R - 90, f ? lighten(c, 0.4) : '#f7d3a4']].forEach(([r, x]) => { g.fillStyle = x as string; g.beginPath(); g.arc(160, 160, r as number, 0, 7); g.fill(); }); if (f) face(g, 160, 150, 130, 'flat', darken(c, 0.55)); else { g.strokeStyle = darken(c, 0.1); g.lineWidth = 3; g.beginPath(); g.moveTo(160, 160); g.lineTo(220, 128); g.moveTo(160, 160); g.lineTo(140, 235); g.stroke(); } }));
    this.tex('arrow', 40, 170, g => { g.fillStyle = '#5c5c66'; g.beginPath(); g.moveTo(20, 0); g.lineTo(32, 34); g.lineTo(8, 34); g.closePath(); g.fill(); g.fillStyle = C.brown; g.fillRect(16, 32, 8, 100); g.fillStyle = C.coral; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(20, 112); g.lineTo(20 + d * 18, 126); g.lineTo(20 + d * 18, 168); g.lineTo(20, 152); g.closePath(); g.fill(); } });
    this.tex('pip', 20, 44, g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(10, 0); g.lineTo(18, 14); g.lineTo(13, 14); g.lineTo(13, 44); g.lineTo(7, 44); g.lineTo(7, 14); g.lineTo(2, 14); g.closePath(); g.fill(); });
    this.tex('sta', 60, 60, g => { g.fillStyle = C.goldDeep; g.strokeStyle = C.goldDeep; g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 24, a = (i * Math.PI) / 5 - Math.PI / 2; g.lineTo(30 + Math.cos(a) * r, 30 + Math.sin(a) * r); } g.closePath(); g.stroke(); g.fillStyle = C.gold; g.fill(); });
    this.wheel = this.add.container(CX, CY); this.lbl = this.txt(CX, 80, '', 40, C.brown); this.hold = this.img(CX, 860, 'arrow'); this.next();
    this.down(() => this.fire()); this.press(d => { if (d === 'action' || d === 'up') this.fire(); });
  }
  override begin() { this.ctx.sfx.music('tense'); }
  next() {
    this.stage++; const s = this.stage, boss = s % 5 === 0; this.rot = 0; this.on = []; this.wheel.removeAll(true); this.disc = this.img(0, 0, boss ? `boss${(s / 5 - 1) % 3}` : 'log'); this.wheel.add(this.disc);
    this.lbl.setText(boss ? `${s}단계 대장 과녁` : `${s}단계`); this.left = Math.min(12, 6 + Math.floor(s / 3) + (boss ? 2 : 0)); this.pat = s < 3 ? 0 : boss ? 3 : Phaser.Math.Between(0, 3);
    const pre = Math.min(5, Math.floor(s / 2)), slots = Phaser.Utils.Array.Shuffle(Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6)); for (let i = 0; i < pre; i++) this.stick(slots[i]!, 'arrow'); for (let i = pre; i < pre + Phaser.Math.Between(1, 3); i++) this.stick(slots[i]!, 'star');
    this.pips.forEach(p => p.destroy()); this.pips = Array.from({ length: this.left }, (_, i) => this.img(60 + (i % 2) * 30, 930 - Math.floor(i / 2) * 56, 'pip').setTint(0x8b5e34)); this.wheel.setScale(0); this.tweens.add({ targets: this.wheel, scale: 1, duration: 260, ease: 'Quad.easeOut' }); this.ready = false; this.time.delayedCall(260, () => { this.ready = true; }); this.hold.setVisible(true);
  }
  stick(a: number, k: St['k']) { const r = k === 'arrow' ? R + 40 : R + 22, o = this.img(Math.cos(a) * r, Math.sin(a) * r, k === 'arrow' ? 'arrow' : 'sta', k === 'arrow' ? 1 : 0.95); o.setRotation(a - Math.PI / 2); this.wheel.addAt(o, k === 'arrow' ? 0 : this.wheel.length); this.on.push({ o, a, k }); }
  fire() { if (!this.ready || this.left <= 0) return; if (this.fly) { this.queued = true; return; } this.left--; this.pips[this.left]?.setAlpha(0.2); this.fly = this.img(CX, 860, 'arrow'); this.hold.setVisible(this.left > 0); this.ctx.sfx.whoosh(); }
  override tick(dt: number) {
    const s = this.stage, b = 1.5 + Math.min(1.9, s * 0.1), t = this.t; this.spd = this.pat === 0 ? b : this.pat === 1 ? -b : this.pat === 2 ? b * 1.35 * Math.sin(t * 1.1) + 0.3 : b * (1 + 0.75 * Math.sin(t * 2.2)) * (Math.floor(t / 4.2) % 2 ? -1 : 1);
    this.rot += this.spd * dt; this.wheel.setRotation(this.rot); if (!this.fly) return; this.fly.y -= 3600 * dt; if (this.fly.y > CY + R + 40) return;
    const a = wrap(Math.PI / 2 - this.rot), f = this.fly; this.fly = null; f.destroy(); const hit = this.on.find(o => o.k === 'arrow' && Math.abs(wrap(o.a - a)) < 0.17);
    if (hit) { const g = this.img(CX, CY + R + 60, 'arrow').setDepth(20); this.ctx.sfx.bad(); this.ctx.sfx.hit(); this.shake(0.014, 220); this.burst(CX, CY + R + 20, C.gold, 20, 420); this.tweens.add({ targets: g, x: CX + 240, y: 1200, angle: 520, duration: 750, ease: 'Quad.easeIn' }); this.end({ title: '화살끼리 부딪혔어요', desc: `${this.stage}단계까지 왔어요` }, 800); return; }
    const star = this.on.find(o => o.k === 'star' && Math.abs(wrap(o.a - a)) < 0.2); if (star) { star.o.destroy(); this.on.splice(this.on.indexOf(star), 1); this.ctx.addScore(5); this.ctx.sfx.coin(); this.float(CX, CY + R + 70, '+5', C.goldSoft, 44); this.burst(CX, CY + R + 20, C.gold, 18, 340); }
    this.stick(a, 'arrow'); this.ctx.addScore(1); this.ctx.sfx.hit(); this.burst(CX, CY + R, C.cream, 9, 260); this.wheel.y = CY - 10; this.tweens.add({ targets: this.wheel, y: CY, duration: 90 });
    if (this.left === 0) { this.ready = false; this.ctx.sfx.win(); this.shake(0.01, 200); for (let i = 0; i < 6; i++) this.burst(CX + Math.cos(i) * 90, CY + Math.sin(i) * 90, i % 2 ? C.brown : C.gold, 14, 480); this.ctx.addScore(this.stage % 5 ? 3 : 15); this.on.filter(o => o.k === 'arrow').forEach(o => this.tweens.add({ targets: o.o, x: o.o.x * 5, y: o.o.y * 5, angle: '+=400', duration: 500 })); this.tweens.add({ targets: this.disc, scale: 0, duration: 300, ease: 'Quad.easeIn' }); this.time.delayedCall(560, () => this.live && this.next()); }
    else if (this.queued) { this.queued = false; this.fire(); }
  }
  override auto() { if (this.fly || !this.ready || this.t < (this.wait_ ?? 0)) return; const a = wrap(Math.PI / 2 - this.rot - this.spd * 0.09); if (this.on.every(o => o.k !== 'arrow' || Math.abs(wrap(o.a - a)) > 0.3)) { this.fire(); this.wait_ = this.t + 0.28; } }
  wait_ = 0;
}
export default phaserGame(Main, 720, 1000);
