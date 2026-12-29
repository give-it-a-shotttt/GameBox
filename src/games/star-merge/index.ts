import { PScene, phaserGame, Phaser, ball, face } from '../../engine/phaser';
import { C, hex, darken, lighten } from '../../core/palette';
import { clamp } from '../../core/rng';
import { MAX, RADII, nextLevel, points } from './logic';

const COLORS = [C.cyanSoft, C.mint, C.gold, C.coralSoft, C.violetSoft, C.blue, C.coral, C.green, C.violet, C.goldDeep, C.white];
const L = 60, R = 660, TOP = 250, BOT = 1010;
type Star = Phaser.Physics.Matter.Image & { lv: number; dead?: boolean; born: number };

class Main extends PScene {
  stars: Star[] = []; hand!: Phaser.GameObjects.Image; line!: Phaser.GameObjects.Graphics; nextImg!: Phaser.GameObjects.Image; warn!: Phaser.GameObjects.Graphics;
  cur = 0; nxt = 1; x = 360; ready = true; danger = 0; combo = 0; comboT = 0; queue: [Star, Star][] = [];

  build() {
    this.bg('#cbdaff', '#f2f6ff');
    RADII.forEach((r, i) => this.tex(`star${i}`, r * 2 + 4, r * 2 + 4, g => this.star(g, r, COLORS[i]!, i)));
    const jar = this.add.graphics();
    jar.fillStyle(0xffffff, 0.55).fillRoundedRect(L - 14, TOP - 40, R - L + 28, BOT - TOP + 54, 28);
    jar.lineStyle(10, hex(C.blue), 1).beginPath().moveTo(L - 9, TOP - 30).lineTo(L - 9, BOT - 20).arc(L + 15, BOT - 15, 24, Math.PI, Math.PI / 2, true).lineTo(R - 15, BOT + 9).arc(R - 15, BOT - 15, 24, Math.PI / 2, 0, true).lineTo(R + 9, TOP - 30).strokePath();
    this.warn = this.add.graphics();
    const S = { isStatic: true, friction: 0.4 };
    this.matter.add.rectangle(360, BOT + 40, 900, 80, S); this.matter.add.rectangle(L - 40, 500, 80, 1400, S); this.matter.add.rectangle(R + 40, 500, 80, 1400, S);
    this.txt(600, 60, '다음', 24, C.blueDark);
    this.nextImg = this.img(600, 116, 'star1');
    this.line = this.add.graphics(); this.hand = this.img(360, TOP - 90, 'star0');
    this.nxt = nextLevel(Math.random()); this.load_();
    this.matter.world.on('collisionstart', (e: { pairs: { bodyA: MatterJS.BodyType; bodyB: MatterJS.BodyType }[] }) => {
      for (const p of e.pairs) { const a = p.bodyA.gameObject as Star | null, b = p.bodyB.gameObject as Star | null; if (a?.lv !== undefined && b?.lv !== undefined && a.lv === b.lv && a.lv < MAX) this.queue.push([a, b]); }
    });
    this.move(x => { this.x = x; }); this.down(x => { this.x = x; }); this.up(x => { this.x = x; this.drop(); });
    this.press(d => { if (d === 'action' || d === 'down') this.drop(); });
  }
  override begin() {
    this.ctx.sfx.music('calm');
    if (this.ctx.demo) [[150, 930, 6], [330, 940, 5], [456, 958, 3], [584, 934, 5], [240, 800, 4], [400, 810, 5], [540, 790, 3], [140, 740, 3], [310, 680, 2], [470, 680, 3], [610, 760, 1], [210, 650, 1], [380, 600, 0], [560, 640, 2]].forEach(([x, y, l]) => this.spawn(x!, y!, l!));
  }
  star(g: CanvasRenderingContext2D, r: number, c: string, i: number) {
    const m = r + 2;
    ball(g, m, m, r, c);
    g.globalAlpha = 0.35; g.fillStyle = lighten(c, 0.6); g.beginPath();
    for (let k = 0; k < 10; k++) { const a = (k * Math.PI) / 5 - Math.PI / 2, q = k % 2 ? r * 0.55 : r * 0.92; g.lineTo(m + Math.cos(a) * q, m + Math.sin(a) * q); }
    g.closePath(); g.lineJoin = 'round'; g.fill(); g.globalAlpha = 1;
    g.lineWidth = 3; g.strokeStyle = darken(c, 0.3); g.globalAlpha = 0.35; g.beginPath(); g.arc(m, m, r - 1, 0, 7); g.stroke(); g.globalAlpha = 1;
    face(g, m, m - r * 0.02, r * 0.85, i % 3 === 2 ? 'open' : 'smile');
  }
  load_() { this.cur = this.nxt; this.nxt = nextLevel(Math.random()); this.hand.setTexture(`star${this.cur}`).setVisible(true); this.nextImg.setTexture(`star${this.nxt}`).setScale(Math.min(0.5, 32 / RADII[this.nxt]! / 2)); this.punch(this.hand.setScale(0.5), 0.6); }
  spawn(x: number, y: number, lv: number): Star {
    const s = this.matter.add.image(x, y, `star${lv}`) as Star;
    s.setScale(0.5).setCircle(RADII[lv]!).setBounce(0.12).setFriction(0.25, 0.004).setDensity(0.001); s.lv = lv; s.born = this.t; this.stars.push(s); return s;
  }
  drop() {
    if (!this.ready) return; this.ready = false;
    const s = this.spawn(this.clampX(), TOP - 90, this.cur); s.setVelocity(0, 6); this.hand.setVisible(false); this.ctx.sfx.whoosh();
    this.time.delayedCall(480, () => { this.load_(); this.ready = true; });
  }
  clampX() { const r = RADII[this.cur]!; return clamp(this.x, L + r + 2, R - r - 2); }
  override auto() {
    if (!this.ready || this.t % 0.9 > 0.02) return;
    const same = this.stars.filter(s => s.lv === this.cur).sort((a, b) => a.y - b.y)[0];
    const low = [120, 240, 360, 480, 600].map(x => ({ x, y: Math.min(BOT, ...this.stars.filter(s => Math.abs(s.x - x) < 70).map(s => s.y - RADII[s.lv]!)) })).sort((a, b) => b.y - a.y)[0]!;
    this.x = same ? same.x : low.x; this.drop();
  }
  override tick(dt: number) {
    if (this.ctx.input.held('left')) this.x = this.clampX() - 460 * dt;
    if (this.ctx.input.held('right')) this.x = this.clampX() + 460 * dt;
    this.matter.world.step(1000 / 60);
    for (const [a, b] of this.queue.splice(0)) {
      if (a.dead || b.dead) continue; a.dead = b.dead = true;
      const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, lv = a.lv + 1;
      this.stars = this.stars.filter(s => s !== a && s !== b); a.destroy(); b.destroy();
      const n = this.spawn(x, y, lv); this.tweens.add({ targets: n, scale: { from: 0.38, to: 0.5 }, duration: 160, ease: 'Quad.easeOut' });
      this.combo = this.comboT > 0 ? this.combo + 1 : 1; this.comboT = 1.1;
      const p = points(lv) * this.combo; this.ctx.addScore(p); this.ctx.sfx.pop(lv);
      this.burst(x, y, COLORS[lv]!, 8 + lv * 2, 200 + lv * 30); this.float(x, y, this.combo > 1 ? `+${p} ×${this.combo}` : `+${p}`);
      if (lv >= 6) this.shake(0.004);
      for (const s of this.stars) if (s !== n) { const d = Math.hypot(s.x - x, s.y - y), m = RADII[lv]! + RADII[s.lv]! + 14; if (d < m && d > 1) s.setVelocity((s.body as MatterJS.BodyType).velocity.x + ((s.x - x) / d) * 1.6, (s.body as MatterJS.BodyType).velocity.y + ((s.y - y) / d) * 1.6); }
    }
    this.comboT -= dt;
    const x = this.clampX(); this.hand.x += (x - this.hand.x) * 0.5;
    this.line.clear(); if (this.ready) { this.line.fillStyle(hex(C.blue), 0.35); for (let y = TOP - 20; y < BOT - 20; y += 26) this.line.fillCircle(this.hand.x, y, 3); }
    const high = this.stars.some(s => this.t - s.born > 1.2 && s.y - RADII[s.lv]! < TOP);
    this.danger = high ? this.danger + dt : Math.max(0, this.danger - dt * 2);
    this.warn.clear().lineStyle(4, hex(this.danger > 0.2 ? C.red : C.coralSoft), this.danger > 0.2 ? 0.6 + 0.4 * Math.sin(this.t * 14) : 0.8);
    for (let k = L; k < R; k += 28) this.warn.lineBetween(k, TOP, k + 14, TOP);
    if (this.danger > 2.2) { this.stars.forEach((s, i) => this.time.delayedCall(i * 25, () => { this.burst(s.x, s.y, COLORS[s.lv]!, 6); s.setVisible(false); })); this.end({ title: '별이 넘쳤어요' }, 1200); }
  }
}
export default phaserGame(Main, 720, 1060, { matter: { gravity: { x: 0, y: 1.5 } } });
