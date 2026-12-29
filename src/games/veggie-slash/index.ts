import { PScene, phaserGame, Phaser, ball, face } from '../../engine/phaser';
import { C, lighten } from '../../core/palette';

type V = { o: Phaser.GameObjects.Image; k: string; vx: number; vy: number; va: number; r: number; cut: boolean };
const KINDS: Record<string, string> = { tomato: C.red, carrot: C.orange, cucumber: C.green, eggplant: C.violetDeep, pumpkin: C.gold, onion: C.violetSoft, corn: C.goldSoft }, NAMES = Object.keys(KINDS), G = 1150, S = 150;
class Main extends PScene {
  vs: V[] = []; bits: V[] = []; lives = 3; next = 0.4; trail: { x: number; y: number; t: number }[] = []; g!: Phaser.GameObjects.Graphics; combo = 0; ct = 0; cx = 0; cy = 0; wave = 0; botP = { x: 100, y: 600 }; botT: V | null = null;
  build() {
    this.bg('#e8f5ec', '#ffe9c2'); this.tex('cloth', 160, 160, g => { g.fillStyle = 'rgba(127,214,154,.20)'; g.fillRect(0, 0, 80, 160); g.fillRect(0, 0, 160, 80); }); this.add.tileSprite(360, 450, 3200, 3200, 'cloth').setTileScale(0.5).setDepth(-90); const leaf = (g: CanvasRenderingContext2D, x: number, y: number) => { g.fillStyle = C.greenDeep; for (const a of [-0.8, 0, 0.8]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, -9, 6, 14, 0, 0, 7); g.fill(); g.restore(); } };
    this.tex('tomato', S, S, g => { ball(g, 75, 82, 52, C.red); leaf(g, 75, 38); });
    this.tex('carrot', S, S, g => { leaf(g, 75, 26); g.fillStyle = C.orange; g.beginPath(); g.moveTo(44, 40); g.quadraticCurveTo(75, 12, 106, 40); g.quadraticCurveTo(100, 100, 75, 142); g.quadraticCurveTo(50, 100, 44, 40); g.fill(); g.strokeStyle = C.orangeDeep; g.lineWidth = 4; for (const [x, y] of [[50, 58], [84, 74], [62, 96]] as const) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18, y + 2); g.stroke(); } });
    this.tex('cucumber', S, S, g => { g.fillStyle = C.greenDeep; g.beginPath(); g.roundRect(48, 8, 54, 134, 27); g.fill(); g.fillStyle = C.green; g.beginPath(); g.roundRect(54, 12, 32, 126, 16); g.fill(); g.fillStyle = C.mint; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(64 + (i % 2) * 22, 30 + i * 18, 4, 0, 7); g.fill(); } });
    this.tex('eggplant', S, S, g => { g.fillStyle = C.violetDeep; g.beginPath(); g.moveTo(58, 34); g.quadraticCurveTo(24, 142, 76, 142); g.quadraticCurveTo(128, 142, 94, 34); g.closePath(); g.fill(); g.fillStyle = lighten(C.violetDeep, 0.35); g.beginPath(); g.ellipse(58, 98, 8, 24, 0.15, 0, 7); g.fill(); g.fillStyle = C.green; g.beginPath(); g.ellipse(76, 34, 26, 14, 0, 0, 7); g.fill(); g.fillRect(71, 10, 10, 20); });
    this.tex('pumpkin', S, S, g => { g.fillStyle = C.green; g.fillRect(69, 16, 12, 26); for (const [x, c] of [[42, C.goldDeep], [108, C.goldDeep], [58, C.orange], [92, C.orange], [75, C.gold]] as const) { g.fillStyle = c; g.beginPath(); g.ellipse(x, 88, 26, 46, 0, 0, 7); g.fill(); } });
    this.tex('onion', S, S, g => { g.fillStyle = C.violet; g.beginPath(); g.moveTo(75, 10); g.quadraticCurveTo(80, 42, 112, 58); g.quadraticCurveTo(140, 84, 108, 122); g.quadraticCurveTo(75, 148, 42, 122); g.quadraticCurveTo(10, 84, 38, 58); g.quadraticCurveTo(70, 42, 75, 10); g.fill(); g.strokeStyle = C.violetSoft; g.lineWidth = 4; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(75, 40); g.quadraticCurveTo(75 + k * 50, 86, 75 + k * 14, 132); g.stroke(); } });
    this.tex('corn', S, S, g => { g.fillStyle = C.gold; g.beginPath(); g.ellipse(75, 68, 30, 60, 0, 0, 7); g.fill(); g.fillStyle = C.goldDeep; for (let y = 22; y < 110; y += 14) for (const x of [60, 75, 90]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } g.fillStyle = C.green; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(75, 144); g.quadraticCurveTo(75 + d * 58, 110, 75 + d * 42, 54); g.quadraticCurveTo(75 + d * 24, 100, 75, 116); g.fill(); } });
    this.tex('chili', S, S, g => { g.fillStyle = C.redDeep; g.beginPath(); g.moveTo(46, 44); g.quadraticCurveTo(75, 22, 104, 44); g.quadraticCurveTo(116, 110, 62, 146); g.quadraticCurveTo(76, 110, 46, 44); g.fill(); g.fillStyle = C.greenDeep; g.beginPath(); g.ellipse(75, 38, 30, 12, 0, 0, 7); g.fill(); g.fillRect(71, 8, 9, 26); face(g, 78, 66, 44, 'flat', '#ffffff'); });
    for (const [k, c] of Object.entries(KINDS)) this.tex(`sp_${k}`, 120, 120, g => { g.fillStyle = c; g.globalAlpha = 0.5; g.beginPath(); g.arc(60, 60, 26, 0, 7); g.fill(); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 34 + (i * 13) % 20; g.beginPath(); g.arc(60 + Math.cos(a) * r, 60 + Math.sin(a) * r, 4 + (i * 5) % 7, 0, 7); g.fill(); } });
    this.g = this.add.graphics().setDepth(800); this.ctx.stat('lf', '기회', this.lives);
    this.down((x, y) => { this.trail = [{ x, y, t: this.t }]; }); this.move((x, y, h) => { if (h) this.swipe(x, y); });
  }
  override begin() { this.ctx.sfx.music('bright'); }
  span() { const w = Math.min(this.view.w, 1100); return [360 - w / 2 + 70, 360 + w / 2 - 70] as const; }
  toss(k: string, delay = 0) { this.time.delayedCall(delay * 1000, () => { if (!this.live) return; const [a, b] = this.span(), x = a + Math.random() * (b - a), h = Math.min(this.view.h, 1150), up = h * (0.62 + Math.random() * 0.2); this.vs.push({ o: this.img(x, 450 + this.view.h / 2 + 70, k), k, vx: ((360 - x) * 0.55 + (Math.random() - 0.5) * 160) * 0.8, vy: -Math.sqrt(2 * G * up), va: (Math.random() - 0.5) * 300, r: 60, cut: false }); this.ctx.sfx.tone(240, 0.12, 'sine', 0.12, 160); }); }
  swipe(x: number, y: number) {
    const a = this.trail[this.trail.length - 1]; this.trail.push({ x, y, t: this.t }); if (!a || Math.hypot(x - a.x, y - a.y) < 4) return;
    for (const v of this.vs) { if (v.cut) continue; const k = Phaser.Math.Clamp(((v.o.x - a.x) * (x - a.x) + (v.o.y - a.y) * (y - a.y)) / Math.max(1, (x - a.x) ** 2 + (y - a.y) ** 2), 0, 1); if (Math.hypot(a.x + (x - a.x) * k - v.o.x, a.y + (y - a.y) * k - v.o.y) < v.r) this.slice(v, Math.atan2(y - a.y, x - a.x)); }
  }
  slice(v: V, ang: number) {
    v.cut = true; const { x, y } = v.o;
    if (v.k === 'chili') { this.ctx.sfx.boom(); this.shake(0.02, 320); this.cameras.main.flash(180, 255, 180, 160); this.burst(x, y, C.red, 40, 620, 1.6); this.lose(); v.o.destroy(); return; }
    const c = KINDS[v.k]!; this.ctx.sfx.whoosh(); this.ctx.sfx.pop(this.combo); this.burst(x, y, c, 16, 420, 1.3); const sp = this.img(x, y, `sp_${v.k}`, 1.7).setDepth(-10).setAngle(Math.random() * 360); this.tweens.add({ targets: sp, alpha: 0, duration: 1600, onComplete: () => sp.destroy() });
    for (const d of [-1, 1]) { const h = this.img(x, y, v.k).setRotation(v.o.rotation); h.setCrop(d < 0 ? 0 : S, 0, S, S * 2); this.bits.push({ o: h, k: v.k, vx: v.vx + Math.cos(ang + Math.PI / 2) * 170 * d, vy: Math.min(v.vy, 0) * 0.4 - 130, va: d * 230, r: 0, cut: true }); }
    v.o.destroy(); this.combo++; this.ct = 0.28; this.cx = x; this.cy = y; this.ctx.addScore(10);
  }
  lose() { this.ctx.stat('lf', '기회', --this.lives); this.ctx.sfx.bad(); if (this.lives <= 0) this.end({ title: '기회를 모두 썼어요' }); }
  override tick(dt: number) {
    const bottom = 450 + this.view.h / 2 + 110; this.next -= dt; if (this.next <= 0) { this.wave++; const lv = Math.min(5, 1 + Math.floor(this.wave / 4)), n = Phaser.Math.Between(1, Math.min(6, 1 + lv)), rush = this.wave % 10 === 0; for (let i = 0; i < (rush ? 9 : n); i++) this.toss(Phaser.Utils.Array.GetRandom(NAMES), rush ? i * 0.16 : Math.random() * 0.45); if (!rush && this.wave > 3 && Math.random() < 0.18 + lv * 0.08) this.toss('chili', Math.random() * 0.4); if (rush) this.ctx.toast('채소가 쏟아져요'); this.next = Math.max(0.95, 1.9 - this.wave * 0.02) + (rush ? 1.2 : 0); }
    for (const v of [...this.vs, ...this.bits]) { if (!v.o.active) continue; v.vy += G * dt; v.o.x += v.vx * dt; v.o.y += v.vy * dt; v.o.angle += v.va * dt; }
    for (const v of this.vs) if (!v.cut && v.o.y > bottom && v.vy > 0) { v.cut = true; v.o.destroy(); if (v.k !== 'chili') { this.float(Phaser.Math.Clamp(v.o.x, 60, 660), bottom - 180, '놓침', C.redSoft, 34); this.lose(); if (!this.live) return; } }
    this.vs = this.vs.filter(v => v.o.active); this.bits = this.bits.filter(v => v.o.y < bottom || (v.o.destroy(), false));
    if (this.ct > 0 && (this.ct -= dt) <= 0) { if (this.combo >= 3) { this.ctx.addScore(this.combo * 10); this.float(this.cx, this.cy - 50, `한 번에 ${this.combo}개 +${this.combo * 10}`, C.goldSoft, 40); this.ctx.sfx.coin(); } this.combo = 0; }
    this.trail = this.trail.filter(p => this.t - p.t < 0.13); this.g.clear(); for (let i = 1; i < this.trail.length; i++) { const a = this.trail[i - 1]!, b = this.trail[i]!; this.g.lineStyle(3 + 15 * (i / this.trail.length), 0xffffff, 0.95).lineBetween(a.x, a.y, b.x, b.y); }
  }
  override auto() { const t = this.vs.filter(v => !v.cut && v.k !== 'chili' && v.vy > -420 && v.o.y < 820).sort((a, b) => b.o.y - a.o.y)[0]; if (!t) return; const p = this.botP, d = Math.hypot(t.o.x - p.x, t.o.y - p.y), s = Math.min(d + 20, 75); if (!this.trail.length) { this.trail = [{ x: p.x = t.o.x - 160, y: p.y = t.o.y + 60, t: this.t }]; return; } p.x += ((t.o.x - p.x) / (d || 1)) * s; p.y += ((t.o.y - p.y) / (d || 1)) * s; this.swipe(p.x, p.y); }
}
export default phaserGame(Main, 720, 900);
