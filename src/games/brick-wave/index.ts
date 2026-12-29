import { PScene, phaserGame, Phaser, roundRect } from '../../engine/phaser';
import { C, darken } from '../../core/palette';

type Brick = { o: Phaser.GameObjects.Image; t: Phaser.GameObjects.Text | null; hp: number; c: number; x: number; y: number; kind: number };
type Ball = { o: Phaser.GameObjects.Image; vx: number; vy: number; trail: number };
type Drop = { o: Phaser.GameObjects.Image; k: number };
const COLS = 8, BW = 84, BH = 40, X0 = 24, COL = [C.sky, C.green, C.gold, C.orange, C.coral, C.violet], PY = 930, DROPS = ['공 세 개', '넓은 받침', '관통 공', '기회 +1'];
class Main extends PScene {
  pad!: Phaser.GameObjects.Image; tx = 360; bricks: Brick[] = []; balls: Ball[] = []; drops: Drop[] = []; lives = 3; wave = 0; fall = 0; wide = 0; pierce = 0; combo = 0; stuck = true; next = 0;
  build() {
    this.bg('#1d3575', '#466ed0');
    COL.forEach((c, i) => this.tex(`br${i}`, BW, BH, g => { roundRect(g, 2, 4, BW - 4, BH - 6, 11, darken(c, 0.3), false); roundRect(g, 2, 2, BW - 4, BH - 9, 11, c); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.roundRect(12, 7, 26, 5, 3); g.fill(); }));
    this.tex('pd', 150, 34, g => { roundRect(g, 1, 4, 148, 29, 15, C.coralDeep, false); roundRect(g, 1, 1, 148, 26, 13, C.coral); g.fillStyle = '#fff'; g.globalAlpha = 0.6; g.beginPath(); g.roundRect(20, 6, 60, 5, 3); g.fill(); });
    this.tex('bl', 30, 30, g => { const l = g.createRadialGradient(11, 10, 1, 15, 15, 14); l.addColorStop(0, '#ffffff'); l.addColorStop(1, C.goldSoft); g.fillStyle = l; g.beginPath(); g.arc(15, 15, 13, 0, 7); g.fill(); });
    [C.blue, C.green, C.violet, C.coral].forEach((c, i) => this.tex(`dr${i}`, 52, 52, g => { roundRect(g, 2, 2, 48, 48, 16, c); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); if (i === 0) for (const [x, y] of [[26, 17], [17, 33], [35, 33]] as const) { g.moveTo(x + 6, y); g.arc(x, y, 6, 0, 7); } if (i === 1) { g.moveTo(11, 26); g.lineTo(41, 26); g.moveTo(18, 19); g.lineTo(11, 26); g.lineTo(18, 33); g.moveTo(34, 19); g.lineTo(41, 26); g.lineTo(34, 33); } if (i === 2) { g.moveTo(26, 40); g.lineTo(26, 12); g.moveTo(16, 22); g.lineTo(26, 12); g.lineTo(36, 22); } if (i === 3) { g.moveTo(26, 14); g.lineTo(26, 38); g.moveTo(14, 26); g.lineTo(38, 26); } if (i) g.stroke(); else g.fill(); }));
    this.rect(360, 520, 712, 1010, 30, '#161e38', 0.45); const l = this.add.graphics(); l.lineStyle(3, 0xffffff, 0.2); for (let x = 20; x < 700; x += 28) l.lineBetween(x, 860, x + 14, 860);
    this.pad = this.img(360, PY, 'pd'); for (let i = 0; i < 5; i++) this.row(5 - i); this.newBall(); this.ctx.stat('lf', '기회', this.lives);
    const go = (x: number) => { this.tx = x; }; this.move(go); this.down(x => { go(x); this.launch(); }); this.press(d => { if (d === 'action' || d === 'up') this.launch(); });
  }
  override begin() { this.ctx.sfx.music('bouncy'); }
  row(y: number) {
    this.wave++; const lv = 1 + Math.floor(this.wave / 6), pat = Phaser.Math.Between(0, 4);
    for (let c = 0; c < COLS; c++) {
      if (pat === 0 && c % 2 || pat === 1 && (c === 3 || c === 4) || pat === 2 && (c + this.wave) % 3 === 0 || pat === 3 && Math.random() < 0.3) continue;
      const hp = Math.min(6, Math.max(1, lv - Phaser.Math.Between(0, Math.max(1, lv - 1)))), x = X0 + c * BW + BW / 2, Y = 40 + y * (BH + 6); const b: Brick = { o: this.img(x, Y, `br${this.wave % 6}`), t: hp > 1 ? this.txt(x, Y, String(hp), 24) : null, hp, c: this.wave % 6, x, y: Y, kind: Math.random() < 0.09 ? Phaser.Math.Between(0, 20) : -1 }; if (y === 0) { b.o.setAlpha(0); this.tweens.add({ targets: b.o, alpha: 1, duration: 300 }); } this.bricks.push(b);
    }
  }
  newBall() { this.stuck = true; this.balls.push({ o: this.img(this.pad.x, PY - 30, 'bl'), vx: 0, vy: 0, trail: 0 }); }
  launch() { if (!this.stuck) return; this.stuck = false; const b = this.balls[0]!; b.vx = Phaser.Math.Between(-200, 200); b.vy = -790; this.ctx.sfx.jump(); }
  hitBrick(b: Brick) {
    b.hp -= this.pierce > 0 ? 3 : 1; this.combo++; this.ctx.addScore(10 + Math.min(20, this.combo) * 2); this.ctx.sfx.pop(Math.min(14, this.combo)); const c = COL[b.c]!;
    if (b.hp > 0) { b.t?.setText(b.hp > 1 ? String(b.hp) : ''); this.punch(b.o, 1.12); this.burst(b.x, b.y, c, 4, 140); return; }
    this.burst(b.x, b.y, c, 14, 300); this.shake(0.0025, 70); b.o.destroy(); b.t?.destroy(); this.bricks.splice(this.bricks.indexOf(b), 1); if (this.combo % 10 === 0) this.float(b.x, b.y, `연속 ${this.combo}`, C.goldSoft, 30);
    if (b.kind >= 0) { const k = b.kind < 8 ? 0 : b.kind < 14 ? 1 : b.kind < 19 ? 2 : 3; this.drops.push({ o: this.img(b.x, b.y, `dr${k}`), k }); }
  }
  take(k: number) { this.float(this.pad.x, PY - 60, DROPS[k]!, '#ffffff', 30); this.ctx.sfx.coin(); if (k === 0) { for (const b of this.balls.slice(0, 4)) for (const s of [-1, 1]) this.balls.push({ o: this.img(b.o.x, b.o.y, 'bl'), vx: b.vx + s * 230, vy: b.vy || -600, trail: 0 }); this.stuck = false; for (const b of this.balls) if (!b.vy) b.vy = -640; } if (k === 1) this.wide = 14; if (k === 2) this.pierce = 7; if (k === 3) this.ctx.stat('lf', '기회', ++this.lives); }
  override tick(dt: number) {
    const inp = this.ctx.input, ax = (inp.held('right') ? 1 : 0) - (inp.held('left') ? 1 : 0); if (ax) this.tx = this.pad.x + ax * 60; this.wide -= dt; this.pierce -= dt; const pw = this.wide > 0 ? 112 : 75; this.pad.scaleX = Phaser.Math.Linear(this.pad.scaleX, 0.5 * (pw / 75), 0.15);
    this.pad.x = Phaser.Math.Clamp(this.pad.x + Phaser.Math.Clamp(this.tx - this.pad.x, -1700 * dt, 1700 * dt), pw + 8, 712 - pw); if (this.stuck) { this.balls[0]!.o.setPosition(this.pad.x, PY - 30); if (this.t > 2.5) this.launch(); }
    const spd = Math.min(1080, 790 + this.t * 2); this.fall += dt; const every = Math.max(3.2, 6.5 - this.t / 30);
    if (this.fall > every || this.bricks.length < 6) { this.fall = 0; for (const b of this.bricks) { b.y += BH + 6; this.tweens.add({ targets: b.t ? [b.o, b.t] : b.o, y: b.y, duration: 260, ease: 'Quad.easeOut' }); } this.row(0); }
    for (const b of this.balls) {
      if (this.stuck) break; const n = Math.hypot(b.vx, b.vy) || 1; b.vx *= spd / n; b.vy *= spd / n; if (Math.abs(b.vy) < 170) b.vy = 170 * Math.sign(b.vy || -1); const o = b.o; o.setTint(this.pierce > 0 ? 0xc5aefa : 0xffffff);
      if (++b.trail % 3 === 0) { const t = this.img(o.x, o.y, 'bl', 0.8).setAlpha(0.35); this.tweens.add({ targets: t, alpha: 0, scale: 0.1, duration: 220, onComplete: () => t.destroy() }); }
      for (const ax2 of ['x', 'y'] as const) {
        o[ax2] += (ax2 === 'x' ? b.vx : b.vy) * dt; const h = this.bricks.find(k => Math.abs(o.x - k.x) < BW / 2 + 9 && Math.abs(o.y - k.o.y) < BH / 2 + 9);
        if (h) { if (this.pierce <= 0) { o[ax2] -= (ax2 === 'x' ? b.vx : b.vy) * dt; if (ax2 === 'x') b.vx *= -1; else b.vy *= -1; } this.hitBrick(h); }
      }
      if (o.x < 18) { o.x = 18; b.vx = Math.abs(b.vx); this.ctx.sfx.tap(); } if (o.x > 702) { o.x = 702; b.vx = -Math.abs(b.vx); this.ctx.sfx.tap(); } if (o.y < 32) { o.y = 32; b.vy = Math.abs(b.vy); this.ctx.sfx.tap(); }
      if (b.vy > 0 && o.y > PY - 26 && o.y < PY + 16 && Math.abs(o.x - this.pad.x) < pw + 14) { const k = Phaser.Math.Clamp((o.x - this.pad.x) / pw, -1, 1); b.vx = Math.sin(k * 1.05) * spd; b.vy = -Math.cos(k * 1.05) * spd; o.y = PY - 27; this.combo = 0; this.ctx.sfx.hit(); this.burst(o.x, PY - 14, '#ffffff', 5, 160); this.pad.y = PY + 7; this.tweens.add({ targets: this.pad, y: PY, duration: 130 }); }
    }
    this.balls = this.balls.filter(b => b.o.y < 1060 || (b.o.destroy(), false));
    for (const d of this.drops) { d.o.y += 230 * dt; d.o.angle = Math.sin(this.t * 4) * 10; if (Math.abs(d.o.y - PY) < 34 && Math.abs(d.o.x - this.pad.x) < pw + 26) { this.take(d.k); d.o.destroy(); } } this.drops = this.drops.filter(d => d.o.active && (d.o.y < 1060 || (d.o.destroy(), false)));
    if (!this.balls.length) { this.ctx.stat('lf', '기회', --this.lives); this.ctx.sfx.bad(); this.shake(0.01, 200); if (this.lives <= 0) { this.end({ title: '공을 모두 놓쳤어요' }); return; } this.t = Math.max(0, this.t); this.newBall(); this.time.delayedCall(900, () => this.live && this.launch()); }
    if (this.bricks.some(b => b.o.y > 850)) { this.shake(0.016, 300); this.ctx.sfx.boom(); this.end({ title: '벽돌이 바닥까지 내려왔어요' }); }
  }
  override auto() { const b = this.balls.filter(k => k.vy > 0).sort((a, c) => c.o.y - a.o.y)[0]; if (b) this.tx = b.o.x + Math.sin(this.t * 2.3) * 48; if (this.stuck) this.launch(); }
}
export default phaserGame(Main, 720, 1040);
