import DALLAE from '../../assets/hd/dallae.png';
import DALLAE_F from '../../assets/hd/dallae.json';
import DUMAN from '../../assets/hd/duman.png';
import DUMAN_F from '../../assets/hd/duman.json';
import HARAM from '../../assets/hd/haram.png';
import HARAM_F from '../../assets/hd/haram.json';
import ICONS from '../../assets/hd/icons.png';
import ICONS_F from '../../assets/hd/icons.json';
import { tip } from '../../core/tip';
import { type Frames, HdGame, hdGame } from '../../engine/hd';
import { Battle, EL, HEROES, judge, PERKS, pick, SPMAX, STARS, type Hit, type Pid, type Skill, type Tgt, windows } from './logic';

const IMG = import.meta.glob<string>('../../assets/hd/{boss,ground}*.png', { eager: true, query: '?url', import: 'default' });
const BF = import.meta.glob<Frames>('../../assets/hd/boss*.json', { eager: true, import: 'default' });
const url = (n: string) => IMG[`../../assets/hd/${n}.png`]!;
const PARTS: Pid[] = ['C', 'B', 'A'], ELC = { cut: '#9ad8ff', charm: '#ffb0d8', shot: '#ffd070' };
const ease = (k: number) => 1 - (1 - k) ** 3, inout = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
interface Hero { x: number; y: number; ox: number; oy: number; f: string; ft: number; flash: number; hp: number; a: number }
interface Btn { x: number; y: number; w: number; h: number; f: () => void; id?: string }
interface Orb { x: number; y: number; f: (o: Orb, k: number) => void; t: number; T: number; c: string; r: number; pic?: string; spin: number }
interface Arc { x: number; y: number; r: number; a0: number; a1: number; w: number; t: number; T: number; c: string }
interface Junk { p: Pid; x: number; y: number; vx: number; vy: number; rot: number; vr: number; t: number; f: string }
interface Ring { x: number; y: number; t: number; T: number; c: string; hide: boolean; res: number }
type Run = { stage: number; perks: string[]; score: number };

class SoulHunter extends HdGame {
  run: Run = { stage: 0, perks: [], score: 0 }; b!: Battle; hs: Hero[] = []; ready = false; mode: 'none' | 'skill' | 'aim' | 'ring' = 'none'; cur = 0; sel = 0; tgt = 0; btns: Btn[] = []; rings: Ring[] = []; orbs: Orb[] = []; arcs: Arc[] = []; junk: Junk[] = []; tw: { t: number; T: number; f: (k: number) => void; done: () => void }[] = [];
  /** 자판이 있는 기기 */ kb = matchMedia('(pointer: fine)').matches && !this.ctx.demo; bf = ''; bo = { x: 0, y: 0, flash: 0, part: '' as string, lag: 1, a: 1, clip: 0, shake: 0 }; banner: { s: string; sub: string; t: number; T: number; c: string } | null = null; msg = ''; msgT = 0; fade = 1; dark = 0; answer: ((v: number) => void) | null = null; ringHit: ((off: number) => void) | null = null; hint = ''; idle = 0; combo = 0;
  override dims(w: number, h: number, tall: boolean): [number, number] { if (tall) { const W = Math.max(270, Math.ceil(w / h * 536)); return [W, W * h / w]; } const W = Math.min(1000, Math.max(420, (h < 340 ? 262 : 298) * w / h)); return [W, W * h / w]; }
  get bx() { return this.tall ? this.W * 0.36 : this.W * 0.31; } get by() { return this.tall ? this.H - 140 : this.H - 58; } get S() { return this.b.stage; }
  build() {
    this.hs = [0, 1, 2].map(() => ({ x: 0, y: 0, ox: 0, oy: 0, f: '', ft: 0, flash: 0, hp: 1, a: 1 })); this.grade.thr = 0.9; this.grade.bloom = 0.85;
    this.down((x, y) => { if (this.mode === 'ring') { this.hitRing(); return; } for (const q of [...this.btns].reverse()) if (x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) { q.f(); return; } });
    this.press(d => { if (this.mode === 'ring') { if (d === 'action' || d === 'action2') this.hitRing(); return; } const n = this.mode === 'skill' ? this.menu().length : this.mode === 'aim' ? this.aims().length : 0; if (!n) return; const v = (d === 'right' || d === 'down' ? 1 : d === 'left' || d === 'up' ? n - 1 : 0); if (this.mode === 'skill') { if (v) { this.sel = (this.sel + v) % n; this.ctx.sfx.tap(); } else if (d === 'action') this.choose(this.sel); } else { if (v) { this.tgt = (this.tgt + v) % n; this.ctx.sfx.tap(); } else if (d === 'action') this.confirm(this.tgt); else if (d === 'action2') this.back(); } });
    // 왼손 키로 바로 고르기: QWER은 기술, ASDF는 노릴 곳
    this.onKey(c => { if (this.mode === 'ring') { this.hitRing(); return; } const q = 'QWER'.indexOf(c[3]!), a = 'ASDF'.indexOf(c[3]!), m = this.menu(); if (q >= 0) { if (this.mode === 'aim') this.back(); else if (this.mode === 'skill') this.choose(q === 3 ? m.findIndex(k => !k.s) : q); } else if (a >= 0 && this.mode === 'aim' && a < this.aims().length) this.confirm(a); });
  }
  override begin() { this.ctx.sfx.music('tense'); void this.boot(); }
  async boot() {
    const s = this.ctx.store.get<Run | null>('run', null);
    if (s && s.stage > 0 && !this.ctx.demo) { const k = await this.ctx.choose('어디서부터 할까요?', [{ title: `${s.stage + 1}번째 거인부터`, desc: `얻은 힘 ${s.perks.length}개를 그대로 가지고 이어서 싸워요` }, { title: '처음부터', desc: '첫 거인부터 새로 시작해요' }]); if (k === 0) this.run = { ...s, perks: [...s.perks] }; else this.ctx.store.set('run', null); }
    this.ctx.setScore(this.run.score); await this.stage(this.run.stage);
  }
  hx(i: number) { return this.tall ? this.W - [92, 56, 26][i]! : this.W * [0.64, 0.75, 0.85][i]!; }
  hy(i: number) { return this.by + (this.tall ? [4, -16, 14] : [2, -18, 14])[i]!; }
  wait(t: number) { return new Promise<void>(r => this.after(t, r)); }
  tween(T: number, f: (k: number) => void) { return new Promise<void>(done => this.tw.push({ t: 0, T, f, done })); }
  say(s: string, t = 2) { this.msg = s; this.msgT = t; }

  async stage(n: number) {
    this.ready = false; this.fade = 1; const id = n + 1, [bi, gi] = await Promise.all([this.load(`boss${id}`), this.load(`ground${id}`)]); this.img.boss = bi; this.img.ground = gi; this.at.boss = BF[`../../assets/hd/boss${id}.json`]!; this.clearHue(); const lit = n === 6 || n === 7; Object.assign(this.grade, { bloom: lit ? 0.45 : 0.85, light: lit ? 0.45 : 0.9, mul: lit ? [0.88, 0.88, 0.92] : [1, 1, 1] });
    this.b = new Battle(n, this.run.perks); this.hs.forEach((h, i) => Object.assign(h, { ox: 170, oy: 0, f: 'r', flash: 0, hp: 1, a: 1, x: this.hx(i), y: this.hy(i) })); this.bo = { x: 0, y: 0, flash: 0, part: '', lag: 1, a: 1, clip: 0, shake: 0 }; this.junk = []; this.orbs = []; this.bf = ''; this.ctx.stat('stage', '거인', `${id}/10`); this.ready = true;
    void this.tween(0.6, k => { this.fade = 1 - k; }); await Promise.all(this.hs.map((h, i) => this.wait(i * 0.16).then(() => this.tween(0.8, k => { h.ox = 170 * (1 - ease(k)); })).then(() => { h.f = ''; })));
    this.pose('c', 0.9); this.ctx.sfx.boom(); this.shake(5, 0.5); this.wave(this.bx, this.by - 90, 220, 9, 0.7); this.banner = { s: this.b.boss.name, sub: this.b.boss.sub, t: 0, T: 2.2, c: this.b.boss.c }; await this.wait(2.1); this.say(this.b.boss.hint, 4);
    await this.fight();
  }
  private cache = new Map<string, HTMLImageElement>();
  private async load(n: string) { let i = this.cache.get(n); if (!i) { i = new Image(); i.src = url(n); await i.decode().catch(() => new Promise(r => { i!.onload = r; })); this.cache.set(n, i); } return i; }
  async fight(): Promise<void> {
    const b = this.b;
    while (this.live) {
      for (let h = 0; h < 3; h++) { if (!b.alive(h)) continue; this.cur = h; await this.turn(h); if (b.won) return this.win(); }
      await this.wait(0.35); if (b.stun) { this.say(`${b.boss.name}의 공격을 끊었어요!`); this.pose('d', 1.1); this.ctx.sfx.bad(); await this.wait(1.1); } else { const m = b.upkeep(); if (m) { this.say(m); this.pose('c', 0.7); this.spark(this.bx, this.by - 80, { n: 26, c: b.boss.c, r: 60, v: 40, g: -60, t: 1 }); this.ctx.sfx.tone(180, 0.5, 'sawtooth', 0.1, 120); await this.wait(0.9); } await this.bossTurn(); if (b.lost) return this.lose(); }
      const back = b.endTurn(); if (back.length) { this.banner = { s: '되살아난 그믐', sub: '부서진 곳이 돌아왔어요', t: 0, T: 1.6, c: b.boss.c }; this.pose('c', 1); this.flash(b.boss.c, 0.5, 0.5); this.ctx.sfx.boom(); await this.wait(1.6); }
    }
  }
  menu(): { s: Skill | null; ok: boolean; i: number }[] { const m = HEROES[this.cur]!.skills.map((s, i) => ({ s: s as Skill | null, ok: this.b.can(this.cur, i), i })); if (this.b.star >= STARS) m.push({ s: null, ok: true, i: 9 }); return m; }
  aims(): Tgt[] { return ['body', ...(['A', 'B', 'C'] as Pid[]).filter(p => !this.b.parts[p].broken)] as Tgt[]; }
  ask() { return new Promise<number>(r => { this.answer = r; }); }
  choose(i: number) { const m = this.menu()[i]; if (!m) return; if (!m.ok) { this.ctx.sfx.bad(); this.say(m.s && m.s.icon === 'trap' && this.b.trap ? '덫은 싸움마다 한 번만 쓸 수 있어요' : '기력이 모자라요', 1.4); return; } this.sel = i; this.ctx.sfx.tap(); const a = this.answer; this.answer = null; a?.(m.i); }
  confirm(i: number) { this.tgt = i; this.ctx.sfx.pop(3); const a = this.answer; this.answer = null; a?.(i); }
  back() { const a = this.answer; this.answer = null; this.ctx.sfx.tap(); a?.(-1); }
  async turn(h: number) {
    const b = this.b, me = this.hs[h]!; this.sel = 0; void this.tween(0.22, k => { me.ox = -16 * ease(k); });
    for (;;) {
      let s = 0, to: Tgt = 'body'; const auto = pick(b, h); if (h === 0 && this.S === 0 && b.turn === 0) this.hint = '기술을 고르세요'; else this.hint = '';
      if (this.ctx.demo) { await this.wait(0.35); this.mode = 'skill'; this.sel = b.star >= STARS ? 4 : auto.s; await this.wait(0.3); s = this.sel === 4 ? 9 : auto.s; to = auto.to; this.mode = 'none'; } else { this.mode = 'skill'; s = await this.ask(); }
      this.mode = 'none'; if (s === 9) { await this.burst(); if (b.won) return; continue; }
      const k = HEROES[h]!.skills[s]!;
      if (k.aim === 'one' && !this.ctx.demo) { const L = this.aims(); this.tgt = Math.max(0, L.findIndex(t => t !== 'body' && b.boss.parts[t].weak === k.el)); this.mode = 'aim'; if (this.S === 0 && b.turn === 0) this.hint = '노릴 곳을 고르세요. 약점 표시가 있는 곳이 좋아요'; const a = await this.ask(); this.mode = 'none'; if (a < 0) continue; to = this.aims()[a] ?? 'body'; }
      await this.cast(h, s, k, to); break;
    }
    void this.tween(0.25, k => { me.ox = -16 * (1 - k); });
  }
  spot(t: Tgt): [number, number] { const f = this.at.boss!, r = f[t === 'body' ? 'i0' : `i0.${t}`]; if (!r || !r[2]) return [this.bx, this.by - 80]; const n = this.b.boss.name; let x = r[4]! + r[2]! / 2, y = r[5]! + r[3]! / 2; if (t === 'body') { y = Math.max(y, -100); if (n === '이무기') x -= 10; } return [this.bx + this.bo.x + x, this.by + this.bo.y + y]; }
  /** 고리가 줄어드는 동안 누르기를 기다린다 */
  ring(x: number, y: number, T: number, c: string, hide = false): Promise<0 | 1 | 2> {
    const r: Ring = { x, y, t: 0, T, c, hide, res: -1 }; this.rings.push(r); this.mode = 'ring'; const eye = this.b.n('eye');
    return new Promise(done => { let ok = false; const fin = (off: number) => { if (ok) return; ok = true; this.ringHit = null; r.res = judge(off, eye); const g = r.res as 0 | 1 | 2; this.after(0.24, () => { this.rings.splice(this.rings.indexOf(r), 1); }); if (g === 2) { this.combo++; this.ctx.sfx.tone(1320, 0.12, 'triangle', 0.25, 300); this.spark(x, y, { n: 14, c: ['#ffffff', '#ffe58a'], v: 130, t: 0.35 }); } else { this.combo = 0; if (g === 1) this.ctx.sfx.tone(880, 0.09, 'triangle', 0.2); } this.float(x, y - 22, ['놓침', '좋아요', '완벽!'][g]!, ['#b8b4c8', '#bfffd0', '#ffe58a'][g]!, g === 2 ? 13 : 11); done(g); };
      this.ringHit = fin; const late = () => { if (!ok) { if (r.t >= r.T + windows(eye).good) fin(9); else this.after(0.02, late); } }; late(); if (this.ctx.demo) { const e = Math.random() < 0.6 ? (Math.random() - 0.5) * 0.1 : (Math.random() - 0.5) * 0.4; this.after(Math.max(0.05, T + e), () => fin(e)); } });
  }
  hitRing() { const r = this.rings.find(q => q.res < 0); if (r && this.ringHit && r.t > 0.12) this.ringHit(r.t - r.T); }
  pose(f: string, t: number) { this.bf = f; this.idle = t; }
  slash(x: number, y: number, r: number, a0: number, a1: number, c = '#e8f6ff', w = 9, T = 0.22) { this.arcs.push({ x, y, r, a0, a1, w, t: 0, T, c }); }
  fly(x0: number, y0: number, x1: number, y1: number, T: number, c: string, o: { arc?: number; r?: number; pic?: string } = {}) { return new Promise<void>(res => { this.orbs.push({ x: x0, y: y0, t: 0, T, c, r: o.r ?? 5, pic: o.pic, spin: 0, f: (q, k) => { q.x = x0 + (x1 - x0) * k; q.y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * (o.arc ?? 0); q.spin = k * 9; } }); this.after(T, res); }); }
  async cast(h: number, s: number, k: Skill, to: Tgt) {
    const b = this.b, me = this.hs[h]!, sfx = this.ctx.sfx; this.hint = this.S === 0 && b.turn === 0 && h === 0 ? '고리가 겹치는 순간 누르세요!' : '';
    if (k.aim === 'self' || (k.aim === 'team' && k.icon !== 'heal')) { me.f = k.icon === 'shield' ? 'g' : 'm0'; await this.wait(0.25); me.f = k.icon === 'shield' ? 'g' : 'm1'; b.act(h, s, 'body', 1); sfx.coin(); const c = k.icon === 'trap' ? '#ffd070' : '#7ae0ff'; this.wave(me.x + me.ox, me.y - 36, 70, 5); this.spark(me.x + me.ox, me.y - 30, { n: 24, c, v: 60, g: -40, r: 18 }); this.float(me.x + me.ox, me.y - 78, k.name, c, 11); if (k.icon === 'trap') { await this.fly(me.x - 10, me.y - 50, this.bx + 40, this.by - 6, 0.4, c, { arc: 40, pic: 'trap' }); sfx.hit(); this.shake(3); this.pose('h', 0.6); } await this.wait(0.45); me.f = ''; return; }
    if (k.icon === 'heal') { me.f = 'm0'; const g = await this.ring(me.x + me.ox, me.y - 40, 0.8, '#7af0a0'); me.f = 'm1'; const r = b.act(h, s, 'body', g); sfx.win(); this.hs.forEach((q, i) => { if (r.heal[i]) { this.float(q.x, q.y - 80, `+${r.heal[i]}`, '#9affb8', 12); q.f === 'k' && (q.f = ''); } this.spark(q.x, q.y - 20, { n: 18, c: ['#9affb8', '#e8ffe8'], v: 30, g: -80, r: 14, t: 0.9 }); }); this.flash('#9affb8', 0.25, 0.4); await this.wait(0.7); me.f = ''; return; }
    const [tx, ty] = this.spot(to), melee = h === 0;
    if (melee) { me.f = 'r'; const ax = tx + 62 - me.x, ay = Math.max(-34, Math.min(0, ty + 46 - me.y)); await this.tween(0.24, q => { me.ox = -16 + (ax + 16) * inout(q); me.oy = -Math.sin(q * Math.PI) * 16 + ay * q; }); me.f = 'w'; } else me.f = h === 1 ? 'w' : 'a0';
    const g = await this.ring(tx, ty, k.cost ? 0.72 : 0.62, ELC[k.el!]); me.f = 'a0'; await this.wait(0.05); const r = b.act(h, s, to, g);
    if (melee) { const n = k.hits ?? 1; for (let i = 0; i < n; i++) { me.f = i % 2 ? 'a0' : 'a1'; sfx.whoosh(); this.slash(tx + 14, ty, 46 + g * 6, i % 2 ? 0.6 : -2.4, i % 2 ? -2.6 : 1.1, k.icon === 'break' ? '#ffd98a' : '#dff4ff', 8 + g * 3); if (i < n - 1) { this.punch(tx, ty, 1, '#cfeaff'); await this.wait(0.13); } } me.f = 'a1'; this.land(r.hits, g, '#cfeaff'); await this.wait(0.14); me.f = 'a2'; await this.wait(0.22); me.f = 'r'; await this.tween(0.26, q => { me.ox = me.ox * (1 - q) - 16 * q; me.oy *= 1 - q; }); }
    else if (h === 1) { me.f = 'a1'; sfx.whoosh(); const L = k.aim === 'all' ? r.hits.map(q => this.spot(q.to)) : [[tx, ty] as [number, number]]; await Promise.all(L.map((q, i) => this.wait(i * 0.07).then(() => this.fly(me.x + me.ox - 26, me.y - 46, q[0], q[1], 0.3, k.icon === 'flame' ? '#ff9a4a' : '#ffb0d8', { arc: 26 + i * 8, pic: 'talis' })))); if (k.icon === 'flame') for (const q of L) this.spark(q[0], q[1], { n: 26, c: ['#ff7a2a', '#ffd84a', '#ff4a2a'], v: 90, g: -120, t: 0.8, s: 3 }); this.land(r.hits, g, k.icon === 'flame' ? '#ff9a4a' : '#ffb0d8'); me.f = 'a2'; await this.wait(0.4); }
    else { me.f = 'a1'; const mx = me.x + me.ox - 42, my = me.y - 58; sfx.boom(); this.flash('#ffe8b0', 0.18, 0.12); this.spark(mx, my, { n: 20, c: ['#ffd070', '#ffffff', '#ff9a4a'], v: 170, a: Math.PI, spread: 0.7, t: 0.3 }); this.spark(mx, my, { n: 12, c: ['#8a8698', '#6a667c'], v: 36, a: Math.PI, spread: 1.6, t: 1, g: -20, s: 3, glow: 0 }); const L = r.hits.map(q => this.spot(q.to)); for (const q of L) this.beam(mx, my, q[0], q[1]); this.land(r.hits, g, '#ffd070'); await this.wait(0.12); me.f = 'a2'; await this.wait(0.35); }
    me.f = ''; if (r.hits.some(q => q.broke)) await this.wait(0.7); await this.wait(0.12);
  }
  beams: { x0: number; y0: number; x1: number; y1: number; t: number }[] = [];
  beam(x0: number, y0: number, x1: number, y1: number) { this.beams.push({ x0, y0, x1, y1, t: 0.14 }); }
  punch(x: number, y: number, p: number, c: string) { this.freeze(0.035 * p); this.shake(2 + p * 2, 0.12 + p * 0.05); this.spark(x, y, { n: 8 + p * 8, c: ['#ffffff', c], v: 90 + p * 50, t: 0.4 }); this.ctx.sfx.hit(); this.bo.flash = 0.12; }
  land(hits: Hit[], g: number, c: string) {
    let tot = 0; for (const h of hits) { const [x, y] = this.spot(h.to); this.punch(x, y, 1 + g, c); this.bo.part = h.to; this.float(x + (Math.random() - 0.5) * 16, y - 12, `${h.dmg}`, h.weak ? '#ffd84a' : '#ffffff', h.weak ? 17 : 13); if (h.weak) this.float(x, y - 30, '약점!', '#ff8a5a', 10); tot += h.dmg; if (h.broke) this.crack(h.to as Pid, x, y); }
    if (g === 2) this.wave(...this.spot(hits[0]!.to), 110, 7); this.pose('h', 0.28); this.run.score += Math.round(tot / 2) + g * 10; this.ctx.setScore(this.run.score);
  }
  crack(p: Pid, x: number, y: number) { const f = this.at.boss![`h.${p}`]?.[2] ? `h.${p}` : `i0.${p}`; this.junk.push({ p, x: this.bx + this.bo.x, y: this.by + this.bo.y, vx: -30 - Math.random() * 40, vy: -120, rot: 0, vr: (Math.random() - 0.5) * 3, t: 0, f }); this.flash('#ffffff', 0.55, 0.3); this.shake(9, 0.45); this.freeze(0.12); this.wave(x, y, 260, 14, 0.7); this.spark(x, y, { n: 60, c: ['#ffffff', this.b.boss.c, '#8a8698'], v: 220, g: 260, t: 1, s: 3 }); this.ctx.sfx.boom(); this.ctx.sfx.noise(0.5, 3000, 0.3); this.banner = { s: `${this.b.boss.parts[p].name} 파괴!`, sub: '별을 하나 얻었어요', t: 0, T: 1.1, c: '#ffd84a' }; this.run.score += 150; if (this.b.star >= STARS) tip(this.ctx, 'star', '별이 셋 모였어요. 별 모양 기술로 셋이 함께 공격하세요'); }
  async burst() {
    const b = this.b, sfx = this.ctx.sfx, g: number[] = []; this.banner = { s: '혼불 합동기', sub: '세 번 이어서 누르세요', t: 0, T: 1.1, c: '#ffd84a' }; void this.tween(0.3, k => { this.dark = 0.6 * k; }); sfx.win(); this.hs.forEach((h, i) => { if (b.alive(i)) { h.f = 'm1'; this.spark(h.x, h.y - 30, { n: 30, c: ['#ffd84a', '#7ae0ff'], v: 60, g: -120, r: 12, t: 0.9 }); } }); await this.wait(0.9);
    const L = (['A', 'B', 'C'] as Pid[]); for (let i = 0; i < 3; i++) { const q = this.spot(b.parts[L[i]!].broken ? 'body' : L[i]!); this.hs[i]!.f = 'a0'; g.push(await this.ring(q[0], q[1], 0.52, '#ffd84a')); this.hs[i]!.f = 'a1'; this.punch(q[0], q[1], 1, '#ffd84a'); this.slash(q[0], q[1], 60, i * 2 - 2, i * 2 + 1.4, ['#9ad8ff', '#ffb0d8', '#ffd070'][i]!, 12, 0.3); }
    const [x, y] = this.spot('body'); for (let i = 0; i < 9; i++) { this.slash(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 70, 70, i * 1.7, i * 1.7 + 2.6, ['#9ad8ff', '#ffb0d8', '#ffd070'][i % 3]!, 10, 0.25); sfx.whoosh(); this.shake(5, 0.1); this.bo.flash = 0.08; await this.wait(0.07); }
    const r = b.burst(g); this.dark = 0; this.flash('#ffffff', 0.9, 0.5); this.wave(x, y, 320, 18, 0.9); this.shake(12, 0.6); sfx.boom(); this.spark(x, y, { n: 120, c: ['#ffffff', '#ffd84a', '#7ae0ff', '#ffb0d8'], v: 300, t: 1.1, s: 3 }); this.land(r, 2, '#ffd84a'); await this.wait(0.8); this.hs.forEach((h, i) => { h.f = b.alive(i) ? '' : 'k'; });
  }
  async bossTurn() {
    const b = this.b, mv = b.next.move, sfx = this.ctx.sfx, c = b.boss.c; this.say(mv.name + (mv.all ? '  모두 노려요' : ''), 1.8); this.hint = this.S === 0 && b.turn === 0 ? '닿는 순간 누르면 막아요!' : '';
    const melee = mv.kind === 'smash'; sfx.tone(110, 0.4, 'sawtooth', 0.12, 40);
    for (let i = 0; i < mv.hits.length; i++) {
      const T = mv.hits[i]!, tg = b.targets(); if (!tg.length) break; const mid = tg[Math.floor(tg.length / 2)]!, m = this.hs[mid]!, tx = tg.length > 1 ? this.tall ? this.W - 58 : this.W * 0.75 : m.x, ty = m.y - 38, x0 = this.bo.x, reach = melee ? Math.max(0, tx - this.bx - 118) : 0;
      if (melee) { this.pose('w', 9); const wind = Math.max(0.12, T - 0.2); void this.tween(wind, k => { this.bo.x = x0 + (i ? 0 : -18 * ease(k)); }).then(() => this.tween(0.2, k => { this.bo.x = x0 + (i ? 0 : -18) * (1 - k) + (reach - x0) * inout(k); })).then(() => { this.pose('s', 0.3); }); }
      else { this.pose('c', 9); this.shoot(mv.kind, tx, ty, T, c, tg); }
      const g = await this.ring(tx, ty, T, '#ff7a6a', b.boss.trait === 'hide' && !b.parts.A.broken); const left = Math.max(0, T - this.lastRing); if (left > 0) await this.wait(left);
      this.pose('s', 0.35); const r = b.bossHit(tg, tg.map(() => g)); sfx.hit(); if (melee || mv.kind === 'wave') sfx.boom(); this.shake(g === 2 ? 4 : 8, 0.25); this.freeze(g === 2 ? 0.09 : 0.05); this.spark(tx, ty + 14, { n: 26, c: ['#ffffff', c], v: 160, g: 120, t: 0.5 });
      for (const q of r) { const h = this.hs[q.i]!; if (g === 2) { h.f = 'g'; this.float(h.x, h.y - 80, '막음', '#9ae8ff', 11); this.wave(h.x, h.y - 36, 60, 6, 0.3); this.lits.push({ x: h.x - 14, y: h.y - 40, t: 0.25, c: '#bff0ff' }); } else { h.f = g ? 'g' : 'h'; h.flash = 0.14; this.float(h.x, h.y - 76, `-${q.dmg}`, '#ff7a6a', 15); } }
      if (!g) this.flash('#ff3a3a', 0.22, 0.25); await this.wait(0.16); for (const q of r) this.hs[q.i]!.f = b.alive(q.i) ? '' : 'k'; if (b.lost) { await this.wait(0.7); return; }
    }
    this.pose('', 0); const x0 = this.bo.x; await this.tween(0.3, k => { this.bo.x = x0 * (1 - inout(k)); });
  }
  lastRing = 0; lits: { x: number; y: number; t: number; c: string }[] = [];
  shoot(k: string, tx: number, ty: number, T: number, c: string, tg: number[]) {
    const sx = this.bx + 60, sy = this.by - 120;
    if (k === 'orbs') { this.lits.push({ x: sx, y: sy, t: T * 0.5, c }); this.after(Math.max(0, T - 0.42), () => { this.ctx.sfx.whoosh(); void this.fly(sx, sy, tx, ty, 0.42, c, { arc: 34, r: 8 }); }); }
    else if (k === 'wave') this.after(Math.max(0, T - 0.45), () => { this.ctx.sfx.boom(); this.shake(6, 0.3); this.wave(this.bx + 40, this.by, 200, 8, 0.6); let i = 0; const x0 = this.bx + 40, go = () => { const x = x0 + (tx + 20 - x0) * (i / 9); this.spark(x, this.by + 4, { n: 9, c: ['#c8c0d8', c], v: 120, a: -Math.PI / 2, spread: 1, g: 300, t: 0.6, s: 3, glow: 0.5 }); if (++i < 10) this.after(0.045, go); }; go(); });
    else if (k === 'breath') { let i = 0; const go = () => { this.spark(sx, sy + 20, { n: 7, c: [c, '#ffffff'], v: 380, a: Math.atan2(ty - sy - 20, tx - sx), spread: 0.4, t: 0.7, s: 4, drag: 0.4 }); this.lits.push({ x: sx + 10, y: sy + 20, t: 0.06, c }); if (++i < 14) this.after(0.04, go); }; this.after(Math.max(0, T - 0.5), () => { this.ctx.sfx.noise(0.7, 700, 0.4); go(); }); }
    else for (const i of tg) for (let n = 0; n < 4; n++) { const h = this.hs[i]!, x = h.x + (n - 1.5) * 14; this.after(Math.max(0, T - 0.4 + n * 0.03), () => void this.fly(x - 60, -10, x, h.y - 6, 0.4, c, { r: 4, pic: this.S === 8 ? 'bolt' : undefined }).then(() => this.spark(x, h.y - 4, { n: 5, c, v: 80, t: 0.4 }))); }
  }
  async win() {
    const sfx = this.ctx.sfx, [x, y] = this.spot('body'); this.mode = 'none'; this.slow = 0.35; this.flash('#ffffff', 0.9, 0.6); this.shake(12, 1); sfx.boom(); this.pose('d', 99); await this.wait(0.5); this.slow = 1; const H = 210;
    await this.tween(1.8, k => { this.bo.clip = k * H; this.bo.flash = 0.05; if (Math.random() < 0.9) this.spark(this.bx + (Math.random() - 0.5) * 130, this.by - H + k * H, { n: 7, c: [this.b.boss.c, '#ffffff'], v: 50, g: -90, t: 1.2, r: 14 }); }); this.bo.a = 0;
    for (let i = 0; i < 26; i++) this.after(i * 0.03, () => void this.fly(x + (Math.random() - 0.5) * 120, y + (Math.random() - 0.5) * 110, this.hs[1]!.x, this.hs[1]!.y - 50, 0.7, this.b.boss.c, { arc: 50, r: 3 })); this.hs.forEach((h, i) => { if (this.b.alive(i)) h.f = 'v'; }); sfx.win();
    const n = this.S, left = this.b.hp.filter(h => h > 0).length; this.run.score += 1000 + n * 200 + left * 200 + Math.max(0, 12 - this.b.turn) * 40; this.ctx.setScore(this.run.score); this.banner = { s: n === 9 ? '달이 돌아왔어요' : '혼불을 거뒀어요', sub: `${this.b.boss.name}을 물리쳤어요`, t: 0, T: 2.4, c: '#ffd84a' }; await this.wait(2.4);
    if (n >= 9) { this.ctx.store.set('run', null); this.end({ win: true, title: '열 거인을 모두 재웠어요', desc: '훔쳐 간 달이 하늘로 돌아갔어요', primary: '처음부터 다시' }, 0.3); return; }
    const pool = [...PERKS].filter(p => !(p.id === 'star' && this.b.n('star') >= 2) && !(p.id === 'eye' && this.b.n('eye') >= 3)).sort(() => Math.random() - 0.5).slice(0, 3), k = await this.ctx.choose('거둔 혼불로 힘을 하나 얻어요', pool.map(p => { const c = this.b.n(p.id); return { title: p.title, desc: p.desc, tag: c ? `${c}개 있음` : undefined }; }));
    this.run.perks.push(pool[k]!.id); this.run.stage = n + 1; this.ctx.store.set('run', this.run); await this.tween(0.5, q => { this.fade = q; }); await this.stage(n + 1);
  }
  lose() { this.hs.forEach(h => { h.f = 'k'; }); const n = this.S; if (n > 0) this.ctx.store.set('run', { ...this.run, score: Math.max(0, this.run.score - 300) }); void this.tween(1.2, k => { this.dark = 0.7 * k; }); this.end({ title: `${this.b.boss.name}에게 졌어요`, desc: this.b.boss.hint, primary: n > 0 ? '이 거인부터 다시' : '다시 하기' }, 1.4); }

  tick(dt: number) {
    for (const h of this.hs) { h.ft += dt; if (h.flash > 0) h.flash -= dt; } if (this.bo.flash > 0) this.bo.flash -= dt; if (this.idle > 0 && this.idle < 9 && (this.idle -= dt) <= 0) this.bf = ''; if (this.msgT > 0) this.msgT -= dt; if (this.banner && (this.banner.t += dt) > this.banner.T) this.banner = null;
    for (const r of this.rings) { r.t += dt; this.lastRing = r.t; } for (const o of this.orbs) { o.t += dt; o.f(o, Math.min(1, o.t / o.T)); if (this.every(0.03)) this.spark(o.x, o.y, { n: 2, c: o.c, v: 16, t: 0.35, s: Math.min(3, o.r) }); } this.orbs = this.orbs.filter(o => o.t < o.T); for (const a of this.arcs) a.t += dt; this.arcs = this.arcs.filter(a => a.t < a.T); for (const q of this.beams) q.t -= dt; this.beams = this.beams.filter(q => q.t > 0); for (const l of this.lits) l.t -= dt; this.lits = this.lits.filter(l => l.t > 0);
    for (const j of this.junk) { j.t += dt; j.vy += 420 * dt; j.x += j.vx * dt; j.y += j.vy * dt; j.rot += j.vr * dt; if (this.every(0.05)) this.spark(j.x, j.y - 60, { n: 3, c: this.b.boss.c, v: 40, t: 0.5, r: 24 }); } this.junk = this.junk.filter(j => j.t < 1.1);
    for (const w of [...this.tw]) { w.t += dt; const k = Math.min(1, w.t / w.T); w.f(k); if (k >= 1) { this.tw.splice(this.tw.indexOf(w), 1); w.done(); } }
    if (this.ready) { const b = this.b; this.bo.lag += (b.bhp / b.bmax - this.bo.lag) * Math.min(1, dt * 3); this.hs.forEach((h, i) => { h.hp += (b.hp[i]! / b.max[i]! - h.hp) * Math.min(1, dt * 4); }); this.airy(); }
  }
  airy() {
    if (!this.every(0.09)) return; const k = this.b.boss.air, W = this.W, H = this.H, x = Math.random() * W, one = (o: Parameters<HdGame['spark']>[2], y = Math.random() * H * 0.8) => this.spark(x, y, { n: 1, drag: 0, ...o });
    if (k === 'fly') { if (Math.random() < 0.35) one({ c: ['#d8ff8a', '#8affd0'], v: 14, t: 2.6, s: 2, turn: 4 }, H * (0.35 + Math.random() * 0.45)); } else if (k === 'ember') one({ c: ['#ff9a3d', '#ffd070', '#ff5a2a'], v: 26, g: -22, t: 2, s: 2 }, H * 0.75); else if (k === 'wisp') { if (Math.random() < 0.4) one({ c: ['#8affd8', '#b080ff'], v: 12, t: 2.4, g: -8, turn: 5 }); } else if (k === 'leaf') one({ c: ['#e8602c', '#f0a030', '#c23434'], v: 26, a: 2.4, spread: 0.7, g: 16, t: 3.4, s: 3, glow: 0, turn: 2 }, -4 + Math.random() * H * 0.4); else if (k === 'petal') one({ c: ['#ffb0d0', '#ffd8e8'], v: 26, a: 2.3, spread: 0.7, g: 12, t: 3.4, s: 2, glow: 0.2, turn: 3 }, Math.random() * H * 0.4); else if (k === 'snow') { for (let i = 0; i < 3; i++) this.spark(Math.random() * W, -4, { n: 1, c: ['#ffffff', '#c8dcff'], v: 60, a: 1.9, spread: 0.5, g: 8, t: 4.5, s: 2, glow: 0.15, drag: 0 }); } else if (k === 'dust') one({ c: ['#ffe8b0', '#ffffff'], v: 14, g: -10, t: 2.2, s: 1 }); else if (k === 'mist') one({ c: ['#c8fff0', '#8ae8e0'], v: 18, t: 1.8, s: 1 }, H * (0.4 + Math.random() * 0.3)); else one({ c: ['#c070ff', '#60ffc0'], v: 14, g: -26, t: 2.4, s: 2 }, H * 0.8);
  }
  hero(i: number) {
    const h = this.hs[i]!, id = HEROES[i]!.id, F = this.at[id]!; let f = h.f; const t = this.t; if (!f) f = this.b.hp[i]! / this.b.max[i]! < 0.25 ? 'g' : `i${Math.floor(t * 8 + i * 2) % 6}`; else if (f === 'r') f = `r${Math.floor(t * 14 + i) % 6}`; else if (f === 'v') f = `v${Math.floor(t * 4 + i) % 2}`; if (!F[f]) f = 'i0';
    const x = h.x + h.ox, y = h.y + h.oy; this.shade(x, h.y + 1, 44, 0.42); if (this.b.ward && this.b.alive(i)) { this.lit(x, y - 34, 40, '#58c8ff', 0.35); } this.pic(id, f, x, y, { flip: true, flash: h.flash > 0 ? 0.8 : 0, a: h.a }); if (this.mode !== 'none' && this.mode !== 'ring' && i === this.cur) { const q = Math.round(Math.sin(t * 6) * 2); this.box(x - 3, y - 88 + q, 7, 2, '#ffd84a'); this.box(x - 2, y - 86 + q, 5, 2, '#ffd84a'); this.box(x - 1, y - 84 + q, 3, 1, '#ffd84a'); this.lit(x, y - 30, 52, '#ffd890', 0.3); }
  }
  foe() {
    const b = this.b, o = this.bo, t = this.t, bx = this.bx + o.x + (o.flash > 0 ? Math.round(Math.sin(t * 90) * 2) : 0), by = this.by + o.y; if (!o.a) return; let f = this.bf; if (!f) f = b.bhp / b.bmax < 0.12 ? 'd' : `i${Math.floor(t * 7) % 6}`; else if (f === 'w' || f === 's' || f === 'c') f += f === 'w' ? 1 + (Math.floor(t * 12) % 2) : f === 'c' ? 1 + (Math.floor(t * 8) % 2) : this.idle > 0.15 ? 0 : 1; const base = f, w = this.at.boss![base]?.[2] ?? 100; this.shade(bx, by + 2, Math.min(180, w * 0.9), 0.45);
    const g = 1 + Math.min(0.2, b.grow * 0.03), look = (p: string) => ({ flash: o.flash > 0 && (o.part === p || o.part === 'body' || !o.part) ? 0.7 : 0, clipY: 0, sx: g, sy: g }), H = 230, cut = (name: string) => { const r = this.at.boss![name]; return r && o.clip > 0 ? Math.max(0, o.clip - (H - 20 + r[5]!)) : 0; };
    const order: ('base' | Pid)[] = this.S === 7 ? ['B', 'base', 'C', 'A'] : this.S === 3 ? ['B', 'base', 'A', 'C'] : this.S === 5 || this.S === 9 || this.S === 2 || this.S === 0 ? ['C', 'base', 'A', 'B'] : ['base', ...PARTS];
    for (const p of order) { if (p !== 'base' && b.parts[p].broken) continue; const n = p === 'base' ? base : `${base}.${p}`; this.pic('boss', n, bx, by, { ...look(p === 'base' ? 'body' : p), clipY: cut(n) }); }
    if (this.mode !== 'ring') { const e = this.spot('body'); this.lit(e[0], e[1] - 30, 70, b.boss.c, 0.16 + 0.05 * Math.sin(t * 3)); }
  }
  paint(g: CanvasRenderingContext2D) {
    const W = this.W, H = this.H; this.btns = []; if (!this.ready) { this.box(-80, -80, W + 160, H + 160, '#07060f'); this.text('다음 싸움터로 가는 중', W / 2, H / 2, 12, '#cfc8f0'); return; }
    { const x = Math.round(W / 2 - 320), y = Math.min(0, Math.round(this.by - 392)), i = this.img.ground!; g.drawImage(i, x, y); if (x > 0) { g.save(); g.scale(-1, 1); g.drawImage(i, -x, y); g.drawImage(i, -x - 1280, y); g.restore(); } } if (this.dark) { g.globalAlpha = this.dark; this.box(-40, -40, W + 80, H + 80, '#05040c'); g.globalAlpha = 1; }
    this.foe(); for (const i of [1, 0, 2]) this.hero(i);
    for (const j of this.junk) this.pic('boss', j.f, j.x, j.y, { rot: j.rot, a: Math.min(1, (1.1 - j.t) * 2), flash: j.t < 0.1 ? 1 : 0 });
    for (const l of this.lits) this.lit(l.x, l.y, 46, l.c, Math.min(1, l.t * 6)); for (const o of this.orbs) { this.lit(o.x, o.y, o.r * 5, o.c, 0.8); if (o.pic) this.pic('icons', o.pic, o.x, o.y + 10, { rot: 0 }); else { this.disc(o.x, o.y, o.r, o.c); this.disc(o.x - 1, o.y - 1, o.r * 0.5, '#ffffff'); } }
    for (const q of this.beams) { const n = Math.ceil(Math.hypot(q.x1 - q.x0, q.y1 - q.y0) / 3), k = q.t / 0.14; for (let i = 0; i < n; i++) { if (i / n < 0.9 - k) continue; const x = q.x0 + (q.x1 - q.x0) * i / n, y = q.y0 + (q.y1 - q.y0) * i / n; this.box(x - 1, y, 3, 1, '#fff2c0'); } this.gg.strokeStyle = '#ffd070'; this.gg.lineWidth = 3 * k; this.gg.beginPath(); this.gg.moveTo(q.x0, q.y0); this.gg.lineTo(q.x1, q.y1); this.gg.stroke(); }
    for (const a of this.arcs) this.crescent(a); this.drawRings();
    if (this.mode === 'aim') this.drawAims(); this.hud(); if (this.banner) this.drawBanner(); if (this.fade > 0) { g.globalAlpha = this.fade; this.box(-40, -40, W + 80, H + 80, '#07060f'); g.globalAlpha = 1; }
  }
  crescent(a: Arc) { const k = a.t / a.T, n = 26, head = ease(Math.min(1, k * 1.7)), tail = Math.max(0, k * 1.6 - 0.6); for (let i = 0; i < n; i++) { const u = i / (n - 1); if (u > head || u < tail) continue; const an = a.a0 + (a.a1 - a.a0) * u, w = a.w * Math.sin(u * Math.PI) * (1 - k * 0.6); for (let r = a.r - w; r <= a.r; r += 1.6) { const x = a.x + Math.cos(an) * r, y = a.y + Math.sin(an) * r * 0.72; this.box(x, y, 3, 3, r > a.r - w * 0.4 ? '#ffffff' : a.c); } this.gg.fillStyle = a.c; this.gg.fillRect(Math.round(a.x + Math.cos(an) * a.r) - 3, Math.round(a.y + Math.sin(an) * a.r * 0.72) - 3, 7, 7); } }
  circle(x: number, y: number, r: number, c: string, w = 2, dash = 0) { const n = Math.ceil(r * 4); this.g.fillStyle = c; for (let i = 0; i < n; i++) { if (dash && Math.floor(i / n * dash * 2) % 2) continue; const a = i / n * 6.2832; this.g.fillRect(Math.round(x + Math.cos(a) * r - w / 2), Math.round(y + Math.sin(a) * r - w / 2), w, w); } }
  drawRings() { const p = windows(this.b.n('eye')).perfect; for (const r of this.rings) { const k = Math.max(0, 1 - r.t / r.T), R = 15 + k * 46; if (r.res >= 0) { this.circle(r.x, r.y, 15 + (r.res === 2 ? 5 : 0), ['#8a8698', '#bfffd0', '#ffe58a'][r.res]!, 2); continue; } this.circle(r.x, r.y, 15, '#ffffff', 2); this.lit(r.x, r.y, 34, r.c, 0.4); const hid = r.hide && r.t / r.T > 0.3 && r.t / r.T < 0.8; if (!hid) this.circle(r.x, r.y, R, Math.abs(r.t - r.T) < p ? '#ffe58a' : r.c, 2); this.lit(r.x, r.y, R + 8, r.c, 0.18); if (this.ctx.demo) continue; const s = matchMedia('(hover: none)').matches ? '누르기' : 'Space'; this.text(s, r.x, r.y + 30, 9, '#ffffff'); } }
  drawAims() {
    const b = this.b, L = this.aims(), el = HEROES[this.cur]!.skills[this.menu()[this.sel]?.i ?? 0]?.el; L.forEach((t, i) => { const [x, y] = this.spot(t), on = i === this.tgt, s = on ? 17 + Math.round(Math.sin(this.t * 8) * 2) : 13, c = on ? '#ffb040' : '#c8c0e0'; for (const [a, d] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) { this.box(x + a * s - (a > 0 ? 5 : 0), y + d * s, 6, 2, c); this.box(x + a * s, y + d * s - (d > 0 ? 4 : 0), 2, 6, c); }
      if (on) this.lit(x, y, 30, '#ffb040', 0.35); if (t !== 'body') { const p = b.parts[t], w = b.boss.parts[t].weak === el; this.bar(x - 15, y + s + 5, 30, 3, p.hp / p.max, w ? '#ffb040' : '#8ab0e8'); if (w) this.text('약점', x, y - s - 6, 9, '#ffd84a'); } this.btns.push({ x: x - 20, y: y - 20, w: 40, h: 40, f: () => this.confirm(i) }); });
  }
  hud() {
    const b = this.b, W = this.W, tall = this.tall, B = b.boss, bw = tall ? W - 20 : Math.min(200, W - 3 * 82 - 26), Y = tall ? 10 : 8;
    this.text(B.name, 10, Y + 5, 13, '#ffffff', 'left'); for (let i = 0; i < STARS; i++) this.pic('icons', i < b.star ? 'star' : 'starx', 10 + bw - 12 - (STARS - 1 - i) * 15, Y + 13, { sx: 0.62, sy: 0.62 }); this.bar(10, Y + 14, bw, 5, b.bhp / b.bmax, '#e8604a', this.bo.lag); this.text(`${b.bhp}`, 10 + bw, Y + 26, 9, '#ffd8d0', 'right');
    let px = 10; for (const p of ['A', 'B', 'C'] as Pid[]) { const q = b.parts[p], w = 26; this.bar(px, Y + 24, w, 2, q.hp / q.max, q.broken ? '#3a3654' : ELC[B.parts[p].weak]); px += w + 6; }
    if (b.next && this.mode !== 'ring') { const n = b.next, s = `다음 공격  ${n.move.name}`, to = n.move.all ? '모두' : HEROES[b.targets()[0]!]?.name ?? ''; this.text(b.stun ? '다음 공격이 끊겼어요' : `${s} → ${to}`, 10, Y + 38, 10, b.stun ? '#9affb8' : n.big ? '#ff6a5a' : '#ffc8a0', 'left'); }
    if (this.msgT > 0) { const my = tall ? Y + 58 : 64, mw = this.msg.length * 9 + 24; this.g.globalAlpha = 0.62 * Math.min(1, this.msgT * 3); this.box(W / 2 - mw / 2, my - 9, mw, 18, '#0a0816'); this.g.globalAlpha = 1; this.text(this.msg, W / 2, my, 11, '#ffffff', 'center', Math.min(1, this.msgT * 3)); }
    // 주인공 카드
    const cw = tall ? (W - 24) / 3 : 78, cx = tall ? 8 : W - 3 * (cw + 4) - 4, cy = tall ? this.H - 104 : 8; HEROES.forEach((h, i) => { const x = cx + i * (cw + 4), on = this.cur === i && this.mode !== 'none' && this.mode !== 'ring'; this.panel(x, cy, cw, 25, on ? '#2c2452' : '#141226', on ? '#ffd84a' : '#4a4472', 0.85); this.text(h.name, x + 6, cy + 8, 10, b.alive(i) ? '#ffffff' : '#8a8698', 'left'); this.text(`${b.hp[i]}`, x + cw - 6, cy + 8, 10, '#d8f0d8', 'right'); this.bar(x + 6, cy + 17, cw - 12, 4, b.hp[i]! / b.max[i]!, b.hp[i]! / b.max[i]! < 0.3 ? '#ff6a5a' : '#6ad890', this.hs[i]!.hp); if (b.acted[i] && b.alive(i)) { this.g.globalAlpha = 0.35; this.box(x, cy, cw, 25, '#05040c'); this.g.globalAlpha = 1; } });
    // 기력
    const sy = tall ? cy - 12 : cy + 31, sx = tall ? 8 : W - SPMAX * 10 - 6; for (let i = 0; i < SPMAX; i++) { this.box(sx + i * 10, sy, 8, 5, '#0c0a16'); this.box(sx + i * 10 + 1, sy + 1, 6, 3, i < b.sp ? '#5ad8ff' : '#2a2648'); } this.text(`기력 ${b.sp}`, tall ? sx + SPMAX * 10 + 4 : sx - 5, sy + 3, 9, '#bfeaff', tall ? 'left' : 'right');
    if (this.mode === 'skill') {
      const m = this.menu(), n = m.length, bs = tall ? Math.min(44, (W - 16) / n - 6) : 34, gap = tall ? 6 : 8, tw = n * bs + (n - 1) * gap, x0 = tall ? (W - tw) / 2 : Math.max(8, Math.min(W - tw - 8, this.hx(this.cur) - tw / 2)), y0 = tall ? this.H - 64 : this.H - 54;
      m.forEach((q, i) => { const x = x0 + i * (bs + gap), on = i === this.sel, yy = on ? y0 - 2 : y0; this.panel(x, yy, bs, bs, on ? '#3a2f6a' : '#1a1734', q.s ? (on ? '#ffd84a' : '#5a5488') : '#ffd84a', 0.94); if (on) this.lit(x + bs / 2, yy + bs / 2, 30, '#ffc860', 0.25); this.g.globalAlpha = q.ok ? 1 : 0.35; this.pic('icons', q.s ? q.s.icon : 'star', x + bs / 2, yy + bs / 2 + 11); this.g.globalAlpha = 1; if (this.kb) this.text(q.s ? 'QWE'[i] ?? '' : 'R', x + 7, yy + 7, 9, '#ffe58a'); if (q.s?.cost) { this.box(x + bs - 11, yy + 1, 10, 10, '#0c0a16'); this.text(`${q.s.cost}`, x + bs - 6, yy + 6, 9, q.ok ? '#5ad8ff' : '#ff6a5a'); } this.btns.push({ x: x - 3, y: yy - 4, w: bs + 6, h: bs + 8, f: () => { if (this.sel === i || !tall) this.choose(i); else { this.sel = i; this.ctx.sfx.tap(); this.choose(i); } } }); });
      const s = m[this.sel]?.s, d = s ? `${s.name}: ${s.desc}` : '혼불 합동기: 셋이 함께 크게 공격해요'; const ty = tall ? this.H - 11 : this.H - 9; this.text(d, tall ? W / 2 : Math.max(120, Math.min(W - 130, x0 + tw / 2)), ty, 9, '#fff0c8');
    } else if (this.mode === 'aim') {
      const L = this.aims(), n = L.length + 1, y = this.H - (tall ? 56 : 30), w = Math.min(tall ? 70 : 84, (W - 12) / n - 4), x0 = (W - n * (w + 4)) / 2; [...L.map(t => (t === 'body' ? '몸통' : B.parts[t].name)), '뒤로'].forEach((s, i) => { const x = x0 + i * (w + 4), on = i === this.tgt; this.panel(x, y, w, tall ? 34 : 24, on ? '#5a3a20' : '#1a1734', on ? '#ffb040' : '#5a5488', 0.94); if (this.kb) this.text(i < L.length ? 'ASDF'[i]! : 'X', x + 7, y + 5, 8, '#ffe58a'); this.text(s, x + w / 2, y + (tall ? 17 : 12), 10, i < L.length && L[i] !== 'body' && B.parts[L[i] as Pid].weak === HEROES[this.cur]!.el ? '#ffd84a' : '#ffffff'); this.btns.push({ x: x - 1, y: y - 4, w: w + 3, h: tall ? 42 : 32, f: () => (i < L.length ? this.confirm(i) : this.back()) }); });
    }
    if (this.hint) this.text(this.hint, W / 2, tall ? 86 : 88, 12, '#ffe58a', 'center', 0.75 + 0.25 * Math.sin(this.t * 6)); if (this.mode === 'aim' && this.tgt > 0) { const p = this.aims()[this.tgt] as Pid; if (p) this.text(`${B.parts[p].name}  약점 ${EL[B.parts[p].weak]}`, W / 2, this.H - (tall ? 66 : 38), 10, '#ffd8a0'); }
  }
  drawBanner() { const q = this.banner!, k = Math.min(1, q.t * 5) * Math.min(1, (q.T - q.t) * 4), y = this.H * (this.tall ? 0.32 : 0.36), h = Math.round(44 * ease(k)); this.g.globalAlpha = 0.72; this.box(-40, y - h / 2, this.W + 80, h, '#0a0816'); this.g.globalAlpha = 1; this.box(-40, y - h / 2, this.W + 80, 1, q.c); this.box(-40, y + h / 2, this.W + 80, 1, q.c); this.gg.globalAlpha = 0.5 * k; this.gg.fillStyle = q.c; this.gg.fillRect(-40, y - h / 2, this.W + 80, 2); this.gg.fillRect(-40, y + h / 2, this.W + 80, 2); this.gg.globalAlpha = 1; const dx = (1 - ease(Math.min(1, q.t * 3))) * 60; this.text(q.s, this.W / 2 - dx, y - 7, 20, '#ffffff', 'center', k); this.text(q.sub, this.W / 2 + dx, y + 12, 10, q.c, 'center', k); }
}
export default hdGame(SoulHunter, { haram: [HARAM, HARAM_F], dallae: [DALLAE, DALLAE_F], duman: [DUMAN, DUMAN_F], icons: [ICONS, ICONS_F] });
