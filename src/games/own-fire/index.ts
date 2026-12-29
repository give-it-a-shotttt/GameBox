import { PxGame, pxGame } from '../../engine/pixel';
import { C } from '../../core/palette';
import { tip } from '../../core/tip';
import { clamp, seeded, shuffle } from '../../core/rng';
import dragon from '../../assets/px/dragon.png';
import walkers from '../../assets/px/walkers.png';

const S = 260, LEN = 8, KIND = ['직선 불', '부채 불', '터지는 불', '도는 불'] as const;
interface Frame { x: number; y: number; a: number }
interface Rec { k: number; f: Frame[]; id: number }
interface Fire { x: number; y: number; vx: number; vy: number; t: number; big: boolean; own: number }
interface Straw { x: number; y: number; burnt: boolean; gem: boolean; t: number }
/** 용이 되어 뿜은 불을 그대로 기록했다가, 양치기가 되어 그 불을 피한다. */
class Main extends PxGame {
  phase: 'intro' | 'dragon' | 'swap' | 'hero' = 'intro'; pt = 0; round = 0; recs: Rec[] = []; cur!: Rec; x = 130; y = 130; a = 0; fires: Fire[] = []; embers: { x: number; y: number; t: number }[] = []; straw: Straw[] = []; hp = 3; inv = 0; got = 0; need = 0; dirn = 0; walk = 0; mv = false; flip = false; aim: { x: number; y: number } | null = null; tile!: HTMLCanvasElement; clouds: { x: number; y: number }[] = []; combo = 0; sleep = 0;
  build() {
    const c = this.tile = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d')!, r = seeded(9); g.fillStyle = '#8fd07f'; g.fillRect(0, 0, S, S); for (let i = 0; i < 26; i++) for (let j = 0; j < 26; j++) if ((i + j) % 2) { g.fillStyle = '#88c978'; g.fillRect(i * 10, j * 10, 10, 10); }
    for (let i = 0; i < 260; i++) { const x = Math.floor(r() * S), y = Math.floor(r() * S); g.fillStyle = r() < 0.7 ? '#6fb566' : ['#fff1d6', '#ffa9c0', '#ffc53d'][Math.floor(r() * 3)]!; g.fillRect(x, y, 1, 2); g.fillRect(x + 1, y + 1, 1, 1); } g.fillStyle = '#d9b27c'; for (let i = 0; i < 46; i++) { const t = i / 45, x = t * S, y = 130 + Math.sin(t * 6) * 26; g.beginPath(); g.ellipse(x, y, 9, 7, 0, 0, 7); g.fill(); }
    for (let i = 0; i <= 26; i++) for (const [x, y] of [[i * 10, 0], [i * 10, S - 7], [0, i * 10], [S - 4, i * 10]] as const) { g.fillStyle = '#6d4a35'; g.fillRect(x, y, 4, 8); g.fillStyle = '#a97a50'; g.fillRect(x, y, 3, 6); }
    if (this.ctx.demo) for (let n = 0; n < 2; n++) this.recs.push(this.fake(n));
    this.move((x, y, e) => { if (e.pointerType === 'mouse') this.aim = { x, y }; }); this.press(() => { this.aim = null; }); this.hud(); this.next();
  }
  fake(n: number): Rec { const f: Frame[] = []; for (let i = 0; i < LEN * 60; i++) { const t = i / 60; f.push({ x: 130 + Math.cos(t * (0.8 + n * 0.3) + n * 2) * 95, y: 130 + Math.sin(t * 1.3 + n) * 85, a: t * 1.1 + n * 2 }); } return { k: n, f, id: n + 1 }; }
  override begin() { this.ctx.sfx.music('tense'); }
  hud() { this.ctx.stat('hp', '기회', this.hp); this.ctx.stat('rd', '라운드', this.round || 1); this.ctx.stat('gm', '보석', `${this.got}/${this.need}`); }
  next() {
    this.goal = undefined;
    this.round++; this.phase = 'intro'; this.pt = 1.5; this.fires = []; this.embers = []; this.got = 0; this.need = Math.min(8, 2 + Math.floor(this.round / 2)); this.cur = { k: (this.round - 1) % 4, f: [], id: this.round }; this.x = 130; this.y = 40; this.a = Math.PI / 2; this.straw = []; for (let i = 0; i < 400 && this.straw.length < 13 + Math.min(7, this.round); i++) { const x = 22 + Math.random() * (S - 44), y = 26 + Math.random() * (S - 48); if (this.straw.every(s => Math.hypot(s.x - x, s.y - y) > 26)) this.straw.push({ x, y, burnt: false, gem: false, t: 0 }); } this.hud();
  }
  /** 같은 시각에 같은 자리에서 같은 불을 뿜게 한다 */
  breathe(k: number, i: number, f: Frame, own: number) {
    const s = (a: number, v: number, t: number, big = false) => this.fires.push({ x: f.x + Math.cos(f.a) * 16, y: f.y + Math.sin(f.a) * 16, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t, big, own });
    if (k === 0 && i % 11 === 0) s(f.a, 120, 0.8); if (k === 1 && i % 34 === 0) for (let n = -2; n <= 2; n++) s(f.a + n * 0.32, 80, 0.9); if (k === 2 && i % 52 === 0) s(f.a, 78, 0.95, true); if (k === 3 && i % 10 === 0) s(f.a + i * 0.11, 62, 1.05); if (i % 9 === 0 && k !== 2) this.ctx.sfx.noise(0.06, 900, 0.05);
  }
  pop(f: Fire) { this.ctx.sfx.boom(); this.shake(5, 0.15); for (let n = 0; n < 9; n++) { const a = (n / 9) * 6.283; this.fires.push({ x: f.x, y: f.y, vx: Math.cos(a) * 74, vy: Math.sin(a) * 74, t: 0.62, big: false, own: f.own }); } }
  dirTo(sp: number, dt: number) { let m = this.axis(); if (this.aim && !m.x && !m.y) { const dx = this.aim.x - this.x, dy = this.aim.y - this.y, l = Math.hypot(dx, dy); if (l > 5) m = { x: (dx / l) * Math.min(1, l / 18), y: (dy / l) * Math.min(1, l / 18) }; } if (this.ctx.demo) m = this.bot(); const l = Math.hypot(m.x, m.y); this.mv = l > 0.12; if (this.mv) { this.a = Math.atan2(m.y, m.x); } this.x = clamp(this.x + m.x * sp * dt, 14, S - 14); this.y = clamp(this.y + m.y * sp * dt, 16, S - 12); return m; }
  goal?: Straw;
  bot() {
    if (this.phase === 'dragon') { const t = this.straw.filter(s => !s.burnt).sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0]; if (!t) return { x: Math.cos(this.t), y: Math.sin(this.t) }; const d = Math.hypot(t.x - this.x, t.y - this.y) || 1; return { x: (t.x - this.x) / d, y: (t.y - this.y) / d }; }
    if (!this.goal?.gem) this.goal = this.straw.filter(s => s.gem).sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0]; const gem = this.goal; let best = { x: 0, y: 0 }, bv = 1e9; for (let i = 0; i <= 16; i++) { const a = (i / 16) * 6.283, x = i < 16 ? Math.cos(a) : 0, y = i < 16 ? Math.sin(a) : 0; let v = 0; for (const T of [0.1, 0.25, 0.45, 0.7]) { const px = clamp(this.x + x * 92 * T, 14, S - 14), py = clamp(this.y + y * 92 * T, 16, S - 12); for (const f of this.fires) if (f.t > T) { const d = Math.hypot(f.x + f.vx * T - px, f.y + f.vy * T - py); if (d < 17) v += (17 - d) * 9; } for (const r of this.recs) { const q = r.f[Math.min(r.f.length - 1, Math.floor((this.pt + T) * 60))]; if (q) { const d = Math.hypot(q.x - px, q.y - py); if (d < 26) v += (26 - d) * 6; } } if (T < 0.2) v += gem ? Math.hypot(gem.x - px, gem.y - py) * 1.6 : Math.hypot(130 - px, 130 - py) * 0.1; } if (v < bv) { bv = v; best = { x, y }; } } return best;
  }
  override tick(dt: number) {
    this.inv -= dt; this.walk += dt; const ph = this.phase;
    if (ph === 'intro' || ph === 'swap') { this.pt -= dt; if (this.pt <= 0) { this.pt = 0; this.phase = ph === 'intro' ? 'dragon' : 'hero'; this.ctx.sfx.tone(880, 0.2, 'square', 0.1); } return; }
    this.pt += dt; const i = this.cur.f.length;
    if (ph === 'dragon') {
      this.dirTo(118, dt); const f = { x: this.x, y: this.y, a: this.a }; this.cur.f.push(f); this.breathe(this.cur.k, i, f, this.cur.id); if (this.pt >= LEN) { this.phase = 'swap'; this.pt = 1.7; this.recs.push(this.cur); tip(this.ctx, 'a', '방금 내가 난 길을 용이 그대로 다시 날아요'); this.fires = []; this.embers = []; this.x = 130; this.y = 226; this.straw.forEach(s => { s.gem = s.burnt; }); this.got = 0; this.sleep = 0; this.hud(); this.ctx.sfx.tone(300, 0.5, 'sawtooth', 0.12, 400); }
    } else {
      const m = this.dirTo(92, dt); if (this.mv) { this.dirn = Math.abs(m.x) > Math.abs(m.y) ? 1 : m.y > 0 ? 0 : 2; this.flip = m.x < 0; } const n = Math.floor(this.pt * 60), o = Math.floor((this.pt - dt) * 60); for (let q = o + 1; q <= n; q++) for (const r of this.recs) { const f = r.f[q]; if (f) this.breathe(r.k, q, f, r.id); } for (const r of this.recs) { const f = r.f[n]; if (f && Math.hypot(f.x - this.x, f.y - this.y) < 11) this.hurt(); }
      for (const s of this.straw) if (s.gem && Math.hypot(s.x - this.x, s.y - 4 - this.y) < 14) { s.gem = false; this.got++; this.combo++; const p = 20 * this.round + this.recs.length * 10; this.ctx.addScore(p); this.float(s.x, s.y - 14, `+${p}`, C.goldSoft); this.ctx.sfx.coin(); this.ctx.sfx.pop(this.got); this.burst(s.x, s.y - 6, [C.cyan, '#ffffff'], 10, 70); this.hud(); }
      if (this.pt >= LEN + 1) this.settle();
    }
    for (const f of [...this.fires]) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; const R = f.big ? 11 : 7; if (ph === 'dragon') { for (const s of this.straw) if (!s.burnt && Math.hypot(s.x - f.x, s.y - 6 - f.y) < R + 6) { s.burnt = true; this.ctx.sfx.pop(this.straw.filter(q => q.burnt).length); this.burst(s.x, s.y - 6, [C.orange, C.gold], 12, 80); this.got = this.straw.filter(q => q.burnt).length; this.ctx.stat('gm', '태움', this.got); } } else if (Math.hypot(this.x - f.x, this.y - 2 - f.y) < R + 1) this.hurt(); if (f.t <= 0 || f.x < -8 || f.y < -8 || f.x > S + 8 || f.y > S + 8) { if (f.big && f.t <= 0) this.pop(f); else if (f.t <= 0 && Math.random() < 0.5) this.embers.push({ x: f.x, y: f.y, t: 0.7 }); f.t = -1; } }
    this.fires = this.fires.filter(f => f.t > 0); this.embers.forEach(e => { e.t -= dt; }); this.embers = this.embers.filter(e => e.t > 0);
  }
  hurt() { if (this.inv > 0 || !this.live) return; this.inv = 1.1; this.hp--; this.hud(); this.combo = 0; this.ctx.sfx.bad(); this.ctx.sfx.hit(); this.shake(7, 0.25); this.freeze(0.09); this.burst(this.x, this.y, [C.orange, C.red, C.gold], 20, 110); if (this.hp <= 0) this.end({ title: '내가 뿜은 불에 당했어요', desc: `${this.round}라운드, 용 ${this.recs.length}마리를 상대했어요` }); }
  settle() {
    if (this.got < this.need) { this.hp--; this.hud(); this.ctx.sfx.bad(); if (this.hp <= 0) { this.end({ title: '보석이 모자랐어요', desc: `${this.need}개 가운데 ${this.got}개를 주웠어요` }); return; } this.ctx.toast('보석이 모자라 기회를 하나 잃었어요'); } else { const b = 100 * this.round; this.ctx.addScore(b); this.ctx.sfx.win(); if (this.hp < 3 && this.round % 2 === 0) { this.hp++; this.hud(); } this.float(130, 100, `라운드 성공 +${b}`, C.goldSoft, 12); }
    this.phase = 'swap'; this.pt = 99; this.fires = []; this.after(0.9, () => { if (!this.live) return; if (this.round % 3 === 0) { if (this.hp < 3) this.hp++; const o = shuffle(Math.random, this.recs.slice()).slice(0, 3); void this.ctx.choose('재울 용을 골라요', o.map(r => ({ title: `${r.id}라운드의 나`, desc: `${KIND[r.k]!}을 뿜어요. 불씨 ${Math.floor(r.f.length / 60)}초` }))).then(i => { this.recs = this.recs.filter(r => r !== o[i]); this.next(); }); } else this.next(); });
  }
  dr(x: number, y: number, a: number, al = 1) { const j = ((Math.round((Math.PI / 2 - a) / (Math.PI / 4)) % 8) + 8) % 8, z = 7 + Math.sin(this.t * 9) * 2; this.g.globalAlpha = 0.22 * al; this.g.fillStyle = '#1d1f38'; this.g.beginPath(); this.g.ellipse(Math.round(x), Math.round(y + 22), 15, 5, 0, 0, 7); this.g.fill(); this.g.globalAlpha = 1; this.spr('dragon', Math.floor(this.t * 9) % 4, j, 72, 72, x, y - z + 6, { a: al }); }
  override draw(g: CanvasRenderingContext2D) {
    const v = this.view; g.fillStyle = '#5da65c'; g.fillRect(v.x - 8, v.y - 8, v.w + 16, v.h + 16); g.drawImage(this.tile, 0, 0); const night = this.phase === 'hero' || (this.phase === 'swap' && this.pt < 50);
    if (night) { g.fillStyle = 'rgba(34,28,74,.34)'; g.fillRect(v.x - 8, v.y - 8, v.w + 16, v.h + 16); }
    for (const e of this.embers) { this.box(e.x - 2, e.y - 1, 4, 2, e.t > 0.35 ? '#ff7a59' : '#7a4a3a'); }
    for (const s of [...this.straw].sort((a, b) => a.y - b.y)) { const { x, y } = s; g.globalAlpha = 0.2; g.fillStyle = '#1d1f38'; g.fillRect(Math.round(x) - 7, Math.round(y) + 3, 14, 3); g.globalAlpha = 1; if (!s.burnt) { this.box(x - 1, y - 8, 3, 13, '#7a5236'); this.box(x - 8, y - 9, 17, 3, '#7a5236'); this.box(x - 5, y - 13, 11, 10, '#1d1f38'); this.box(x - 4, y - 12, 9, 8, '#f0d080'); this.box(x - 3, y - 20, 7, 8, '#1d1f38'); this.box(x - 2, y - 19, 5, 6, '#fff1d6'); this.box(x - 6, y - 21, 13, 3, '#b45309'); this.box(x - 1, y - 17, 1, 1, '#1d1f38'); this.box(x + 1, y - 17, 1, 1, '#1d1f38'); } else { this.box(x - 5, y, 11, 4, '#4a3a3a'); this.box(x - 1, y - 4, 3, 5, '#4a3a3a'); if (this.phase === 'dragon') { const k = Math.floor(this.t * 10 + x) % 3; this.box(x - 3 + k, y - 8, 3, 6, C.orange); this.box(x - 1, y - 5, 3, 4, C.gold); } } if (s.gem && night) { const b = y - 10 + Math.sin(this.t * 5 + x) * 2; this.disc(x, b, 6, '#1d1f38'); g.fillStyle = '#5fd6ff'; for (let q = -4; q <= 4; q++) { const w = 4 - Math.abs(q); g.fillRect(Math.round(x) - w, Math.round(b) + q, w * 2 + 1, 1); } this.box(x - 1, b - 2, 2, 2, '#ffffff'); } }
    if (night) { const p = this.phase === 'hero' ? this.pt : 0; for (const r of this.recs) { for (let q = 1; q <= 5; q++) { const f = r.f[Math.floor((p + q * 0.12) * 60)]; if (f) this.box(f.x - 1, f.y - 1, 2, 2, 'rgba(255,255,255,.55)'); } } const show = this.phase === 'hero' || this.pt < 50; if (show && (this.inv <= 0 || Math.floor(this.t * 16) % 2)) { g.globalAlpha = 0.25; g.fillStyle = '#1d1f38'; g.fillRect(Math.round(this.x) - 6, Math.round(this.y) + 11, 12, 3); g.globalAlpha = 1; this.spr('walkers', this.dirn * 5 + (this.mv ? Math.floor(this.walk * 10) % 4 : 1), 1, 32, 32, this.x, this.y - 2, { flip: this.flip }); } for (const r of this.recs) { const f = r.f[Math.min(r.f.length - 1, Math.floor(p * 60))]!; if (this.phase === 'hero' && this.pt > LEN) continue; this.dr(f.x, f.y, f.a); if (this.phase !== 'hero') this.text(`${r.id}`, f.x, f.y - 20, 9); } } else if (this.phase === 'dragon' || this.phase === 'intro') this.dr(this.x, this.y, this.a);
    for (const f of this.fires) { const k = Math.floor(this.t * 20 + f.x) % 2, r = f.big ? 10 : 5 + k; this.disc(f.x, f.y, r + 1, '#b3262b'); this.disc(f.x, f.y, r - 1, C.orange); this.disc(f.x, f.y, Math.max(1, r - 4), '#fff1b0'); }
    if (this.phase === 'dragon' || this.phase === 'hero') { const k = clamp(this.pt / LEN, 0, 1); this.box(30, 4, 200, 5, '#1d1f38'); this.box(31, 5, 198 * (1 - k), 3, this.phase === 'dragon' ? C.orange : C.cyan); }
    if (this.phase === 'intro') { this.text(`${this.round}라운드`, 130, 100, 20, C.goldSoft); this.text(`용이 되어 ${KIND[this.cur.k]!}을 뿜어요`, 130, 124, 11); } if (this.phase === 'swap' && this.pt < 50) { this.text('이제 그 불을 피해요', 130, 104, 15, C.goldSoft); this.text(`보석 ${this.need}개 이상 줍기`, 130, 126, 11); }
  }
}
export default pxGame(Main, S, S, { dragon, walkers });
