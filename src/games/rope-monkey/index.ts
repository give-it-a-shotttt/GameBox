import { PScene, phaserGame, Phaser, face } from '../../engine/phaser';
import { C, hex, darken } from '../../core/palette';

type A = { x: number; y: number; o: Phaser.GameObjects.Image };
type B = { o: Phaser.GameObjects.Image; k: 'ban' | 'thorn' };
class Main extends PScene {
  m!: Phaser.GameObjects.Container; vx = 430; vy = -520; as: A[] = []; bs: B[] = []; rope: A | null = null; L = 0; g!: Phaser.GameObjects.Graphics; gx = 0; layers: { o: Phaser.GameObjects.TileSprite; k: number }[] = []; ban = 0; save = 0; holding = false; tip!: Phaser.GameObjects.Image; botUp = 0; land!: Phaser.GameObjects.Graphics;
  build() {
    this.bg('#cbdaff', '#e8f5ec'); const tree = (k: string, c: string, h: number, w: number) => this.tex(k, w, 700, g => { for (let i = -1; i < 4; i++) { const x = (i * w) / 3 + 40, y = h + ((i + 3) % 3) * 50; g.fillStyle = darken(c, 0.15); g.fillRect(x - 9, y, 18, 700); g.fillStyle = c; for (const [a, b, r] of [[0, 0, 70], [-52, 40, 52], [52, 40, 52], [0, 60, 60]] as const) { g.beginPath(); g.arc(x + a, y + b, r, 0, 7); g.fill(); } } });
    tree('tr1', '#bfe3cb', 150, 640); tree('tr2', '#7fd69a', 330, 760);
    for (const [k, p] of [['tr1', 0.2], ['tr2', 0.45]] as const) this.layers.push({ o: this.add.tileSprite(0, 0, 10, 700, k).setDepth(-50), k: p }); this.land = this.rect(0, 1300, 6000, 1000, 0, '#5cb87e').setDepth(-45);
    this.tex('hook', 70, 70, g => { g.fillStyle = C.brown; g.beginPath(); g.arc(35, 35, 27, 0, 7); g.fill(); g.fillStyle = C.cream; g.beginPath(); g.arc(35, 35, 17, 0, 7); g.fill(); g.strokeStyle = C.brown; g.lineWidth = 3; g.beginPath(); g.arc(35, 35, 9, 0, 7); g.stroke(); });
    this.tex('mk', 110, 110, g => { g.fillStyle = C.brown; for (const d of [-1, 1]) { g.beginPath(); g.arc(55 + d * 40, 50, 15, 0, 7); g.fill(); } g.beginPath(); g.arc(55, 55, 40, 0, 7); g.fill(); g.fillStyle = C.cream; for (const d of [-1, 1]) { g.beginPath(); g.arc(55 + d * 40, 50, 8, 0, 7); g.fill(); g.beginPath(); g.ellipse(55 + d * 13, 48, 17, 20, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(55, 70, 27, 19, 0, 0, 7); g.fill(); face(g, 55, 50, 44); });
    this.tex('mbody', 60, 80, g => { g.strokeStyle = C.brown; g.lineWidth = 11; g.beginPath(); g.moveTo(26, 10); g.lineTo(20, 60); g.moveTo(36, 10); g.lineTo(42, 58); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(28, 30); g.quadraticCurveTo(-8, 50, 10, 74); g.stroke(); g.fillStyle = C.brown; g.beginPath(); g.ellipse(31, 24, 20, 25, 0, 0, 7); g.fill(); g.fillStyle = C.coral; g.beginPath(); g.ellipse(31, 24, 14, 17, 0, 0, 7); g.fill(); });
    this.tex('ban', 54, 54, g => { g.strokeStyle = C.goldDeep; g.lineWidth = 17; g.beginPath(); g.arc(20, 14, 28, 0.25, 1.75); g.stroke(); g.strokeStyle = C.gold; g.lineWidth = 11; g.stroke(); });
    this.tex('thorn', 130, 420, g => { g.fillStyle = C.greenDeep; g.beginPath(); g.roundRect(35, 24, 60, 420, 30); g.fill(); g.fillStyle = C.green; g.beginPath(); g.roundRect(43, 30, 22, 400, 11); g.fill(); g.fillStyle = C.coral; for (let y = 50; y < 420; y += 46) for (const d of [-1, 1]) { g.beginPath(); g.moveTo(65 + d * 28, y - 13); g.lineTo(65 + d * 58, y); g.lineTo(65 + d * 28, y + 13); g.closePath(); g.fill(); } g.beginPath(); g.moveTo(50, 28); g.lineTo(65, 0); g.lineTo(80, 28); g.fill(); });
    this.g = this.add.graphics().setDepth(8); this.tip = this.img(0, 0, 'hook', 1.5).setAlpha(0.35).setDepth(1).setTint(hex(C.gold)); this.m = this.add.container(120, 380, [this.img(0, 58, 'mbody', 1.05), this.img(0, 0, 'mk')]).setDepth(10); this.gx = 250; while (this.gx < 2600) this.gen(); this.look();
    this.down(() => this.grab()); this.up(() => this.let()); this.press(d => { if (d === 'action' || d === 'up') this.grab(); });
  }
  override begin() { this.ctx.sfx.music('bouncy'); }
  gen() {
    const d = this.gx / 50, y = 150 + Math.random() * Math.min(190, 60 + d * 0.4); this.as.push({ x: this.gx, y, o: this.img(this.gx, y, 'hook').setDepth(2) }); const gap = Math.min(430, 270 + d * 0.32 + Math.random() * 70), mid = this.gx + gap / 2;
    if (Math.random() < 0.6) for (let i = -1; i < 2; i++) this.bs.push({ o: this.img(mid + i * 62, 500 - (1 - i * i) * 46 + Math.random() * 30, 'ban'), k: 'ban' }); if (d > 50 && Math.random() < Math.min(0.5, d / 700)) this.bs.push({ o: this.img(mid, 1010 - Math.min(70, d / 9), 'thorn'), k: 'thorn' }); this.gx += gap;
  }
  pickA() { let b: A | null = null, v = 1e9; for (const a of this.as) { const dx = a.x - this.m.x, dy = a.y - this.m.y; if (dx < -40 || dx > 420 || dy > -30) continue; const s = Math.abs(dx - 190) - (dy < -60 ? 60 : 0); if (s < v) { v = s; b = a; } } return b; }
  grab() { this.holding = true; if (this.rope) return; const a = this.pickA(); if (!a) return; this.rope = a; this.L = Math.max(150, Math.hypot(a.x - this.m.x, a.y - this.m.y)); this.punch(a.o, 1.3); this.ctx.sfx.pop(2); this.burst(a.x, a.y, C.gold, 8, 200); }
  let() { this.holding = false; if (!this.rope) return; this.rope = null; if (this.vx > 0) { this.vx += 50; this.vy -= 130; } this.ctx.sfx.whoosh(); }
  look() { const v = this.view, cx = this.m.x + Math.min(230, v.w * 0.2); this.cameras.main.centerOn(cx, this.H / 2); this.land.x = cx; this.layers.forEach(l => { l.o.setPosition(cx, 460).setSize(v.w + 40, 700).setTileScale(0.5); l.o.tilePositionX = cx * l.k * 2; }); const a = this.rope ? null : this.pickA(); this.tip.setVisible(!!a); if (a) this.tip.setPosition(a.x, a.y); }
  override tick(dt: number) {
    if (this.holding && this.ctx.input.held('action') === false && !this.input.activePointer.isDown && !this.input.pointer1?.isDown && !this.ctx.demo) this.let();
    const m = this.m, inh = this.rope; this.vy += 1500 * dt; if (inh) { const s = Math.hypot(this.vx, this.vy); if (this.vx > 0 && s < 860) { this.vx += 260 * dt; } this.L = Math.max(150, this.L - 95 * dt); } else this.vx = Math.max(this.vx, 230);
    m.x += this.vx * dt; m.y += this.vy * dt;
    if (inh) { const dx = m.x - inh.x, dy = m.y - inh.y, d = Math.hypot(dx, dy); if (d > this.L) { const nx = dx / d, ny = dy / d, r = this.vx * nx + this.vy * ny; m.x = inh.x + nx * this.L; m.y = inh.y + ny * this.L; if (r > 0) { this.vx -= nx * r; this.vy -= ny * r; } } m.setRotation(Phaser.Math.Angle.RotateTo(m.rotation, Math.atan2(m.x - inh.x, inh.y - m.y) + Math.PI, 0.3)); } else m.rotation = Phaser.Math.Angle.RotateTo(m.rotation, Phaser.Math.Clamp(this.vy / 1800, -0.5, 0.6), 0.09);
    if (m.y < 40) { m.y = 40; this.vy = Math.max(0, this.vy); }
    this.g.clear(); if (inh) { this.g.lineStyle(9, hex(C.greenDeep)).lineBetween(inh.x, inh.y, m.x, m.y - 10).lineStyle(4, hex(C.mint)).lineBetween(inh.x, inh.y, m.x, m.y - 10); }
    for (const b of this.bs) { if (!b.o.visible) continue; if (b.k === 'ban') { if (Math.hypot(b.o.x - m.x, b.o.y - m.y) < 74) { b.o.setVisible(false); this.ban++; this.ctx.sfx.coin(); this.burst(b.o.x, b.o.y, C.gold, 9, 220); if (this.ban % 10 === 0) { this.save++; this.ctx.toast('바나나 열 개로 다시 뛰어오를 기회를 얻었어요'); } this.ctx.stat('bn', '바나나', this.ban); this.ctx.stat('sv', '기회', this.save); } } else if (Math.abs(b.o.x - m.x) < 62 && m.y > b.o.y - 235 && this.vy > -900) { this.fail('가시덤불에 닿았어요'); if (!this.live) return; } }
    const v = this.view, left = m.x - v.w; this.as = this.as.filter(a => a.x > left || (a.o.destroy(), false)); this.bs = this.bs.filter(b => b.o.x > left || (b.o.destroy(), false)); while (this.gx < m.x + v.w + 500) this.gen();
    const s = Math.floor((m.x - 120) / 50); if (s > this.ctx.score) { this.ctx.setScore(s); if (s % 100 === 0) this.ctx.toast(`${s}m를 넘었어요`); } this.look(); if (m.y > 960) this.fail('숲 아래로 떨어졌어요');
  }
  fail(t: string) { if (this.save > 0) { this.save--; this.ctx.stat('sv', '기회', this.save); this.vy = -1250; this.vx = 480; this.rope = null; this.m.y = Math.min(this.m.y, 860); this.ctx.sfx.pop(9); this.burst(this.m.x, this.m.y, C.mint, 26, 420); return; } this.ctx.sfx.boom(); this.shake(0.012, 240); this.burst(this.m.x, Math.min(this.m.y, 880), C.brown, 20, 420); this.tweens.add({ targets: this.m, y: 1300, angle: 260, duration: 600 }); this.end({ title: t }, 650); }
  override auto() { if (this.rope) { const a = this.rope; if ((this.m.x > a.x + this.L * 0.52 && this.vy < 0) || this.t > this.botUp) this.let(); } else if (this.vy > -60 || this.m.y > 420) { this.grab(); this.botUp = this.t + 1.6; } }
}
export default phaserGame(Main, 720, 900);
