import { PScene, phaserGame, Phaser } from '../../engine/phaser';
import { C, hex, lighten, darken } from '../../core/palette';
import { pick } from '../../core/rng';

type Sn = { pts: { x: number; y: number }[]; im: Phaser.GameObjects.Image[]; head: Phaser.GameObjects.Image; a: number; ta: number; len: number; c: number; me: boolean; boost: number; think: number; dead: boolean; name: string; tag?: Phaser.GameObjects.Text };
type F = { o: Phaser.GameObjects.Image; v: number };
const R = 1500, COL = [C.coral, C.blue, C.gold, C.green, C.violet, C.cyanSoft, C.orange, C.mint], NAMES = ['콩이', '모루', '단추', '도토리', '새봄', '두부', '호두', '여울', '솜이', '바람', '구슬', '미르', '초롱', '감자'];
class Main extends PScene {
  sn: Sn[] = []; me!: Sn; food: F[] = []; n = 0; kills = 0;
  build() {
    this.bg('#232b41', '#161e38'); this.tex('grid', 80, 80, g => { g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.arc(40, 40, 3, 0, 7); g.fill(); }); this.add.tileSprite(0, 0, R * 2.6, R * 2.6, 'grid').setTileScale(0.5).setDepth(-50);
    const e = this.add.graphics().setDepth(-40); e.lineStyle(60, hex(C.red), 0.22).strokeCircle(0, 0, R + 30).lineStyle(8, hex(C.red), 0.9).strokeCircle(0, 0, R);
    COL.forEach((c, i) => { this.tex(`s${i}`, 64, 64, g => { const l = g.createRadialGradient(24, 22, 4, 32, 32, 31); l.addColorStop(0, lighten(c, 0.45)); l.addColorStop(1, darken(c, 0.12)); g.fillStyle = l; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); }); this.tex(`h${i}`, 76, 76, g => { g.fillStyle = c; g.beginPath(); g.arc(38, 38, 35, 0, 7); g.fill(); g.fillStyle = '#fff'; for (const d of [-1, 1]) { g.beginPath(); g.arc(50, 38 + d * 15, 11, 0, 7); g.fill(); } g.fillStyle = '#1d2340'; for (const d of [-1, 1]) { g.beginPath(); g.arc(54, 38 + d * 15, 6, 0, 7); g.fill(); } }); this.tex(`f${i}`, 40, 40, g => { const l = g.createRadialGradient(20, 20, 1, 20, 20, 20); l.addColorStop(0, '#fff'); l.addColorStop(0.35, c); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(0, 0, 40, 40); }); });
    for (let i = 0; i < 260; i++) this.feed(); this.me = this.spawn(true, 0, 0); for (let i = 0; i < 11; i++) this.spawn(false); this.look();
    const aim = (x: number, y: number) => { this.me.ta = Math.atan2(y - this.me.pts[0]!.y, x - this.me.pts[0]!.x); }; this.move(aim); this.down(aim); this.ctx.pad(['action']);
  }
  override begin() { this.ctx.sfx.music('tense'); }
  feed(x?: number, y?: number, v = 1, c = Phaser.Math.Between(0, 7)) { if (x === undefined) { const a = Math.random() * 7, r = Math.sqrt(Math.random()) * (R - 60); x = Math.cos(a) * r; y = Math.sin(a) * r; } this.food.push({ o: this.img(x, y!, `f${c}`, 0.7 + v * 0.18).setDepth(-20).setBlendMode(Phaser.BlendModes.ADD), v }); }
  spawn(me: boolean, x?: number, y?: number): Sn {
    let px = x ?? 0, py = y ?? 0; if (x === undefined) for (let k = 0; k < 20; k++) { const a = Math.random() * 7, r = 500 + Math.random() * (R - 700); px = Math.cos(a) * r; py = Math.sin(a) * r; if (!this.me || Math.hypot(px - this.me.pts[0]!.x, py - this.me.pts[0]!.y) > 750) break; }
    const c = me ? 0 : 1 + (this.n++ % 7), a = Math.random() * 7, len = me ? (this.ctx.demo ? 90 : 20) : 15 + Math.random() * Math.random() * (180 + this.tier * 90), s: Sn = { pts: Array.from({ length: 6 }, (_, i) => ({ x: px - Math.cos(a) * i * 14, y: py - Math.sin(a) * i * 14 })), im: [], head: this.img(px, py, `h${c}`).setDepth(12), a, ta: a, len, c, me, boost: 0, think: 0, dead: false, name: me ? '나' : pick(Math.random, NAMES) };
    if (!me) s.tag = this.txt(px, py, s.name, 24, '#ffffff', { fontStyle: '500' }).setAlpha(0.75).setDepth(20); this.sn.push(s); return s;
  }
  /** 내가 길어질수록 0에서 5까지 오르는 상대의 사나움 */
  tier = 0;
  rad(s: Sn) { return 17 + Math.min(17, s.len / 28); }
  step(s: Sn, dt: number) {
    const boost = s.me ? this.ctx.input.held('action') && s.len > 14 : s.boost > 0; if (!s.me) s.boost -= dt; if (boost) { s.len -= 7 * dt; if (Math.random() < 0.14) { const t = s.pts[s.pts.length - 1]!; this.feed(t.x, t.y, 0.6, s.c); } } const v = boost ? 440 : 235, r = this.rad(s), D = r * 0.62;
    s.a = Phaser.Math.Angle.RotateTo(s.a, s.ta, (4.6 - Math.min(2, s.len / 220)) * dt); const h = s.pts[0]!; h.x += Math.cos(s.a) * v * dt; h.y += Math.sin(s.a) * v * dt; const want = Math.min(80, 7 + Math.floor(s.len / 4.5));
    while (s.pts.length < want) s.pts.push({ ...s.pts[s.pts.length - 1]! }); if (s.pts.length > want) s.pts.length = want;
    for (let i = 1; i < s.pts.length; i++) { const a = s.pts[i - 1]!, b = s.pts[i]!, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d > D) { b.x = a.x + (dx / d) * D; b.y = a.y + (dy / d) * D; } }
    while (s.im.length < s.pts.length) s.im.push(this.img(0, 0, `s${s.c}`).setDepth(10 - s.im.length * 0.05)); while (s.im.length > s.pts.length) s.im.pop()!.destroy();
    s.pts.forEach((p, i) => { const k = i > s.pts.length - 8 ? 0.55 + (s.pts.length - i) * 0.055 : 1; s.im[i]!.setPosition(p.x, p.y).setScale((r / 60) * k); if (boost) s.im[i]!.setTint(i % 4 === Math.floor(this.t * 20) % 4 ? 0xffffff : 0xdddddd); else s.im[i]!.clearTint(); }); s.head.setPosition(h.x, h.y).setRotation(s.a).setScale(r / 66); s.tag?.setPosition(h.x, h.y - r - 24);
    for (let i = this.food.length - 1; i >= 0; i--) { const f = this.food[i]!, dx = f.o.x - h.x, dy = f.o.y - h.y; if (Math.abs(dx) > 90 || Math.abs(dy) > 90) continue; const d = Math.hypot(dx, dy); if (d < r + 16) { s.len += f.v * 1.4; if (s.me) { this.ctx.sfx.tone(500 + Math.min(700, s.len * 2), 0.05, 'sine', 0.12, 120); } f.o.destroy(); this.food[i] = this.food[this.food.length - 1]!; this.food.pop(); } else if (d < r + 52) { f.o.x -= dx * 0.16; f.o.y -= dy * 0.16; } }
  }
  think(s: Sn) {
    const h = s.pts[0]!; s.think = this.t + 0.12 + Math.random() * 0.16; const danger = (a: number) => { let v = 0; for (const k of [70, 130, 200]) { const x = h.x + Math.cos(a) * k, y = h.y + Math.sin(a) * k; if (Math.hypot(x, y) > R - 40) v += 5; for (const o of this.sn) if (o !== s) { const R2 = this.rad(o) + this.rad(s) + 14; for (let i = 0; i < o.pts.length; i += 2) if (Math.abs(o.pts[i]!.x - x) < R2 && Math.abs(o.pts[i]!.y - y) < R2) { v += 300 / k; break; } } } return v; };
    let want = s.ta, bd = 420; for (const f of this.food) { const dx = f.o.x - h.x, dy = f.o.y - h.y, d = Math.hypot(dx, dy) / f.v; if (d < bd && Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - s.a)) < 1.9) { bd = d; want = Math.atan2(dy, dx); } } if (bd === 420) want += (Math.random() - 0.5) * 0.8;
    // 가까운 상대는 내 앞길을 가로막으러 온다.
    if (!s.me && this.tier && Math.random() < this.tier * 0.13) { const m = this.me.pts[0]!, q = Math.hypot(m.x - h.x, m.y - h.y); if (q < 560) { const l = 150 + q * 0.35; want = Math.atan2(m.y + Math.sin(this.me.a) * l - h.y, m.x + Math.cos(this.me.a) * l - h.x); if (this.tier > 2 && s.len > 60 && Math.random() < 0.15) s.boost = 1; } }
    let best = want, bv = 1e9; for (const o of [0, 0.5, -0.5, 1, -1, 1.7, -1.7, 2.6]) { const v = danger(want + o) * 4 + Math.abs(o); if (v < bv) { bv = v; best = want + o; } } s.ta = best; if (!s.me && s.len > 60 && Math.random() < 0.012) s.boost = 1;
  }
  die(s: Sn, by?: Sn) {
    if (s.dead) return; s.dead = true; s.pts.forEach((p, i) => { if (i % 2 === 0) this.feed(p.x + Math.random() * 20 - 10, p.y + Math.random() * 20 - 10, Math.min(4, 1.2 + s.len / 90), s.c); if (i % 3 === 0) this.burst(p.x, p.y, COL[s.c]!, 5, 220); }); s.im.forEach(i => i.destroy()); s.head.destroy(); s.tag?.destroy();
    if (by === this.me && s !== this.me) { this.kills++; this.ctx.stat('kl', '막아 냄', this.kills); this.ctx.toast(`${s.name}의 길을 막았어요`); this.ctx.sfx.coin(); }
    if (s.me) { this.ctx.sfx.boom(); this.shake(0.016, 300); this.end({ title: by ? `${by.name}의 꼬리에 닿았어요` : '울타리에 닿았어요', desc: `가장 길 때 ${this.ctx.score}` }, 900); }
  }
  look() { const h = this.me.pts[0]!; this.cameras.main.centerOn(h.x, h.y); }
  override tick(dt: number) {
    const inp = this.ctx.input, ax = (inp.held('right') ? 1 : 0) - (inp.held('left') ? 1 : 0); if (ax) this.me.ta = this.me.a + ax * 0.9;
    for (const s of this.sn) { if (!s.me && this.t > s.think) this.think(s); this.step(s, dt); }
    for (const s of this.sn) { if (s.dead) continue; const h = s.pts[0]!; if (Math.hypot(h.x, h.y) > R) { this.die(s); continue; } for (const o of this.sn) { if (o === s || o.dead) continue; const d = this.rad(o) * 0.9 + this.rad(s) * 0.55; if (Math.abs(o.pts[0]!.x - h.x) > 1400) continue; if (o.pts.some(p => Math.abs(p.x - h.x) < d && Math.abs(p.y - h.y) < d && Math.hypot(p.x - h.x, p.y - h.y) < d)) { this.die(s, o); break; } } if (this.me.dead) break; }
    if (!this.live) return; this.sn = this.sn.filter(s => !s.dead); while (this.sn.length < 12) this.spawn(false); if (this.food.length < 260) this.feed(); this.look(); const L = Math.floor(this.me.len); if (L > this.ctx.score) this.ctx.setScore(L); const k = [60, 130, 230, 360, 520].filter(v => this.ctx.score >= v).length; if (k > this.tier) { this.tier = k; if (!this.ctx.demo) this.ctx.toast('상대가 더 사나워졌어요'); } if (this.every(0.5)) this.ctx.stat('rk', '순위', `${1 + this.sn.filter(s => s.len > this.me.len).length}/${this.sn.length}`);
  }
  override auto() { if (this.t > this.me.think) this.think(this.me); }
}
export default phaserGame(Main, 800, 800);
