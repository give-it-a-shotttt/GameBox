import { PScene, phaserGame, Phaser, face } from '../../engine/phaser';
import { C } from '../../core/palette';

type P = { o: Phaser.GameObjects.Image; k: 'n' | 'move' | 'soft' | 'spring'; w: number; vx: number; used: boolean };
type Item = { o: Phaser.GameObjects.Image; k: 'carrot' | 'storm'; vx: number };
const G = 1900, JUMP = -1150;
class Main extends PScene {
  b!: Phaser.GameObjects.Image; vy = JUMP; tx = 360; cam = 0; top = 900; ps: P[] = []; it: Item[] = []; best = 0; night!: Phaser.GameObjects.Image; stars: Phaser.GameObjects.Image[] = []; deco: Phaser.GameObjects.Image[] = []; carrots = 0; keyed = false; pow = 0;
  build() {
    this.bg('#aac3ff', '#fff4f2'); this.night = this.bg('#161e38', '#5a4a9c').setAlpha(0);
    this.tex('star', 16, 16, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(8, 8, 5, 0, 7); g.fill(); });
    const cloud = (k: string, c: string, s: string, extra?: (g: CanvasRenderingContext2D) => void) => this.tex(k, 160, 80, g => { for (const [col, dy] of [[s, 5], [c, 0]] as const) { g.fillStyle = col; g.beginPath(); g.roundRect(8, 26 + dy, 144, 34, 17); g.arc(52, 28 + dy, 22, 0, 7); g.arc(92, 24 + dy, 25, 0, 7); g.arc(122, 34 + dy, 16, 0, 7); g.fill(); } extra?.(g); });
    cloud('cn', '#ffffff', '#cbdaff'); cloud('cmove', C.mintSoft, C.green); cloud('csoft', C.violetSoft, C.violet, g => { g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(24, 46); g.lineTo(136, 46); g.stroke(); });
    cloud('cspring', C.goldSoft, C.goldDeep, g => { g.fillStyle = C.coral; g.beginPath(); g.roundRect(48, 2, 64, 18, 9); g.fill(); });
    cloud('storm', '#5c5c66', '#3d4260', g => { g.fillStyle = C.gold; g.beginPath(); g.moveTo(86, 44); g.lineTo(66, 66); g.lineTo(80, 66); g.lineTo(72, 80); g.lineTo(98, 58); g.lineTo(84, 58); g.closePath(); g.fill(); g.fillStyle = '#fff'; for (const x of [62, 98]) { g.beginPath(); g.arc(x, 34, 5, 0, 7); g.fill(); } });
    this.tex('bunny', 110, 140, g => {
      for (const d of [-1, 1]) { g.save(); g.translate(55 + d * 17, 48); g.rotate(d * 0.16); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, -14, 13, 34, 0, 0, 7); g.fill(); g.fillStyle = C.coralSoft; g.beginPath(); g.ellipse(0, -12, 6, 24, 0, 0, 7); g.fill(); g.restore(); }
      g.fillStyle = '#e5edff'; g.beginPath(); g.ellipse(55, 90, 40, 38, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(55, 86, 40, 36, 0, 0, 7); g.fill(); face(g, 55, 80, 46); g.fillStyle = C.coralSoft; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(55 + d * 26, 92, 7, 5, 0, 0, 7); g.fill(); } g.fillStyle = '#fff'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(55 + d * 20, 126, 15, 9, 0, 0, 7); g.fill(); }
    });
    this.tex('carrot', 50, 60, g => { g.fillStyle = C.green; for (const a of [-0.5, 0, 0.5]) { g.save(); g.translate(25, 18); g.rotate(a); g.beginPath(); g.ellipse(0, -8, 4, 11, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = C.orange; g.beginPath(); g.moveTo(10, 18); g.quadraticCurveTo(25, 10, 40, 18); g.lineTo(27, 56); g.quadraticCurveTo(25, 59, 23, 56); g.closePath(); g.fill(); });
    for (let i = 0; i < 60; i++) this.stars.push(this.add.image(0, 0, 'star').setData('p', [Math.random(), Math.random()]).setDepth(-60).setScale(0.2 + Math.random() * 0.35));
    for (let i = 0; i < 9; i++) this.deco.push(this.img(0, 0, 'cn', 1 + Math.random() * 1.6).setAlpha(0.35).setDepth(-50).setData('p', [Math.random(), Math.random(), 0.2 + Math.random() * 0.4]));
    this.add_(360, 980, 'n'); this.top = 980; while (this.top > -300) this.gen();
    this.b = this.img(360, 860, 'bunny').setDepth(10); this.look();
    const m = (x: number) => { this.tx = x; this.keyed = false; }; this.move(m); this.down(m);
  }
  override begin() { this.ctx.sfx.music('bouncy'); this.vy = JUMP; }
  add_(x: number, y: number, k: P['k']) { const s = k === 'spring' ? 0.9 : 1.05 - Math.min(0.3, this.best / 1500); this.ps.push({ o: this.img(x, y, `c${k}`, s), k, w: 144 * s, vx: k === 'move' ? (90 + Math.random() * 80 + this.best * 0.2) * (Math.random() < 0.5 ? -1 : 1) : 0, used: false }); }
  gen() {
    const h = Math.max(0, (900 - this.top) / 50), gap = Math.min(275, 120 + h * 0.55 + Math.random() * 50); this.top -= gap; const r = Math.random(), x = 90 + Math.random() * 540;
    this.add_(x, this.top, r < Math.min(0.45, h / 400) ? 'move' : r > 0.93 ? 'spring' : 'n');
    if (h > 25 && Math.random() < Math.min(0.5, h / 350)) this.add_(90 + Math.random() * 540, this.top - gap * 0.45, 'soft');
    if (Math.random() < 0.28) this.it.push({ o: this.img(x, this.top - 80, 'carrot', 1.1).setDepth(5), k: 'carrot', vx: 0 });
    else if (h > 90 && Math.random() < Math.min(0.3, h / 900)) this.it.push({ o: this.img(Phaser.Math.Wrap(x + 330, 60, 660), this.top - 130, 'storm', 0.85).setDepth(6), k: 'storm', vx: 70 + h * 0.15 });
  }
  look() {
    const v = this.view, cy = this.cam + this.H / 2; this.cameras.main.centerOn(this.W / 2, cy); const k = Phaser.Math.Clamp((this.best - 60) / 200, 0, 1); this.night.setAlpha(k);
    this.stars.forEach(s => { const [a, b] = s.getData('p') as number[]; s.setPosition(v.x + a! * v.w, cy - v.h / 2 + Phaser.Math.Wrap(b! * v.h - this.cam * 0.08, 0, v.h)).setAlpha(k * 0.9); });
    this.deco.forEach(s => { const [a, b, z] = s.getData('p') as number[]; const H = v.h + 300; s.setPosition(v.x + a! * v.w, cy - H / 2 + Phaser.Math.Wrap(b! * H - this.cam * z!, 0, H)); });
  }
  override tick(dt: number) {
    const b = this.b, inp = this.ctx.input, ax = (inp.held('right') ? 1 : 0) - (inp.held('left') ? 1 : 0); if (ax) { this.keyed = true; } if (this.keyed) this.tx = b.x + ax * 130;
    const px = b.x, py = b.y; b.x = Phaser.Math.Clamp(b.x + Phaser.Math.Clamp((this.tx - b.x) * 9, -780, 780) * dt, 40, 680); this.vy += G * dt; b.y += this.vy * dt; b.setAngle(Phaser.Math.Clamp((b.x - px) * 1.6, -18, 18));
    const st = Phaser.Math.Clamp(-this.vy / 5000, -0.12, 0.2); b.setScale(0.5 * (1 - st * 0.6), 0.5 * (1 + st));
    for (const p of this.ps) {
      p.o.x += p.vx * dt; if (p.o.x < 80 || p.o.x > 640) p.vx *= -1; p.o.x = Phaser.Math.Clamp(p.o.x, 80, 640);
      if (p.used || this.vy <= 0 || py + 62 > p.o.y + 4 || b.y + 62 < p.o.y || Math.abs(b.x - p.o.x) > p.w / 2 + 14) continue;
      b.y = p.o.y - 62; this.vy = p.k === 'spring' ? JUMP * 1.55 : JUMP; this.burst(b.x, p.o.y, '#ffffff', 8, 160); this.punch(p.o, 1.15);
      if (p.k === 'spring') { this.ctx.sfx.pop(8); this.ctx.sfx.whoosh(); } else this.ctx.sfx.jump();
      if (p.k === 'soft') { p.used = true; this.tweens.killTweensOf(p.o); this.tweens.add({ targets: p.o, alpha: 0, y: p.o.y + 60, duration: 300 }); }
    }
    for (const i of this.it) { if (!i.o.visible) continue; i.o.x += i.vx * dt; if (i.o.x < 70 || i.o.x > 650) i.vx *= -1; const d = Math.hypot(i.o.x - b.x, (i.o.y - b.y) * (i.k === 'storm' ? 1.3 : 1)); if (i.k === 'carrot' && d < 66) { i.o.setVisible(false); this.carrots++; this.ctx.stat('ct', '당근', this.carrots); this.burst(i.o.x, i.o.y, C.orange, 12); this.ctx.sfx.coin(); if (this.carrots % 5 === 0) { this.vy = JUMP * 1.75; this.ctx.toast('당근 다섯 개로 크게 뛰어올라요'); this.ctx.sfx.pop(9); } } else if (i.k === 'storm' && d < 62 && this.vy > JUMP * 1.05) { this.ctx.sfx.boom(); this.shake(0.014); this.burst(b.x, b.y, C.gold, 24, 400); this.tweens.add({ targets: b, y: b.y + 900, angle: 300, duration: 800, ease: 'Quad.easeIn' }); this.end({ title: '먹구름에 부딪혔어요' }, 800); return; } }
    this.cam = Math.min(this.cam, b.y - 470); this.best = Math.max(this.best, Math.floor((860 - b.y) / 50)); if (this.best > this.ctx.score) this.ctx.setScore(this.best);
    const bottom = this.cam + this.H / 2 + this.view.h / 2; while (this.top > this.cam - (this.view.h - this.H) / 2 - 300) this.gen();
    this.ps = this.ps.filter(p => p.o.y < bottom + 100 || (p.o.destroy(), false)); this.it = this.it.filter(p => p.o.y < bottom + 100 || (p.o.destroy(), false)); this.look();
    if (b.y > Math.min(bottom, this.cam + this.H + 120) + 60) this.end({ title: '구름을 놓쳤어요' }, 300);
  }
  override auto() { const b = this.b; let t: P | null = null; for (const p of this.ps) if (!p.used && p.o.y > b.y + 50 - Math.max(0, this.vy < 0 ? (this.vy * this.vy) / (2 * G) - 40 : 0) && (!t || p.o.y < t.o.y)) t = p; if (t) { this.tx = t.o.x; this.keyed = false; } }
}
export default phaserGame(Main, 720, 1060);
