import { PScene, phaserGame, Phaser } from '../../engine/phaser';
import { C, hex } from '../../core/palette';
import { pick } from '../../core/rng';
import { WORDS, join, judge, split, type Mark } from './logic';

const S = 98, BX = 66, BY = 60, ROWS = [[...'ㅂㅈㄷㄱㅅㅛㅕㅑ'], [...'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ'], ['확인', ...'ㅋㅌㅊㅍㅠㅜㅡ', '지움']];
const KEY: Record<string, string> = { KeyQ: 'ㅂ', KeyW: 'ㅈ', KeyE: 'ㄷ', KeyR: 'ㄱ', KeyT: 'ㅅ', KeyY: 'ㅛ', KeyU: 'ㅕ', KeyI: 'ㅑ', KeyA: 'ㅁ', KeyS: 'ㄴ', KeyD: 'ㅇ', KeyF: 'ㄹ', KeyG: 'ㅎ', KeyH: 'ㅗ', KeyJ: 'ㅓ', KeyK: 'ㅏ', KeyL: 'ㅣ', KeyZ: 'ㅋ', KeyX: 'ㅌ', KeyC: 'ㅊ', KeyV: 'ㅍ', KeyB: 'ㅠ', KeyN: 'ㅜ', KeyM: 'ㅡ', Enter: '확인', Backspace: '지움' };
const COL: Record<Mark, string> = { hit: C.green, near: C.goldDeep, miss: '#8a8a96' };
class Main extends PScene {
  ans: string[] = []; word = ''; row = 0; cur: string[] = []; cells: { g: Phaser.GameObjects.Graphics; t: Phaser.GameObjects.Text }[][] = []; busy = false; streak = 0; seen = new Map<string, Mark>(); left = WORDS;
  build() {
    this.bg('#fffdf8', '#e5edff'); const used = this.ctx.store.get<string[]>('used', []), pool = WORDS.filter(w => !used.includes(w)); this.word = pick(Math.random, pool.length ? pool : WORDS); this.ans = split(this.word);
    if (!this.ctx.demo) this.ctx.store.set('used', [...used, this.word].slice(-120)); this.streak = this.ctx.demo ? 0 : this.ctx.store.get('streak', 0); this.ctx.setScore(this.streak);
    for (let y = 0; y < 6; y++) { const r = []; for (let x = 0; x < 6; x++) { const X = BX + x * S + S / 2, Y = BY + y * S + S / 2 + 6; r.push({ g: this.add.graphics().setPosition(X, Y), t: this.txt(X, Y, '', 48, C.ink) }); } this.cells.push(r); }
    this.cells.flat().forEach(c => this.box(c.g, '#ffffff', C.blueSoft)); this.keys();
    const h = (e: KeyboardEvent) => { if (!this.live || e.ctrlKey || e.metaKey || !this.scene.isActive()) return; const k = KEY[e.code]; if (k) { e.preventDefault(); this.type(k); } }; addEventListener('keydown', h); this.offs.push(() => removeEventListener('keydown', h));
  }
  override begin() { this.ctx.sfx.music('calm'); }
  box(g: Phaser.GameObjects.Graphics, c: string, line?: string) { g.clear().fillStyle(hex(c)).fillRoundedRect(-44, -44, 88, 88, 20); if (line) g.lineStyle(4, hex(line)).strokeRoundedRect(-44, -44, 88, 88, 20); }
  keys() {
    this.ctx.dock.innerHTML = `<div style="display:grid;gap:6px;max-width:600px;margin:0 auto">${ROWS.map(r => `<div style="display:flex;gap:4px;justify-content:center">${r.map(k => { const m = this.seen.get(k); return `<button data-k="${k}" style="flex:${k.length > 1 ? 1.5 : 1} 1 0;max-width:${k.length > 1 ? 84 : 58}px;height:46px;border-radius:12px;font-weight:600;font-size:${k.length > 1 ? 13 : 18}px;background:${m ? COL[m] : 'var(--bg-regular)'};color:${m ? '#fff' : 'var(--text-main)'}">${k}</button>`; }).join('')}</div>`).join('')}</div>`;
    this.ctx.dock.onclick = e => { const k = (e.target as HTMLElement).closest<HTMLElement>('[data-k]')?.dataset.k; if (k && this.live) this.type(k); };
  }
  type(k: string) {
    if (this.busy) return; const r = this.cells[this.row]!;
    if (k === '지움') { this.cur.pop(); r[this.cur.length]!.t.setText(''); this.box(r[this.cur.length]!.g, '#ffffff', C.blueSoft); return; }
    if (k === '확인') { this.submit(); return; } if (this.cur.length >= 6) return;
    const c = r[this.cur.length]!; this.cur.push(k); c.t.setText(k); this.box(c.g, '#ffffff', C.blue); this.punch(c.t, 1.2); this.ctx.sfx.tap();
  }
  submit() {
    if (this.cur.length < 6) { this.ctx.toast('여섯 칸을 모두 채워 주세요'); this.ctx.sfx.bad(); return; }
    if (!join(this.cur)) { this.ctx.toast('자음, 모음, 받침 순서로 두 글자를 만들어 주세요'); this.ctx.sfx.bad(); return; }
    this.busy = true; const m = judge(this.cur, this.ans), r = this.cells[this.row]!, g = this.cur.slice();
    m.forEach((v, i) => this.time.delayedCall(i * 160, () => { const c = r[i]!; this.tweens.add({ targets: [c.g, c.t], scaleY: 0, duration: 80, yoyo: true, onYoyo: () => { this.box(c.g, COL[v]); c.t.setColor('#ffffff'); } }); if (v === 'miss') this.ctx.sfx.tap(); else this.ctx.sfx.pop(i + (v === 'hit' ? 2 : 0)); }));
    this.time.delayedCall(1100, () => {
      g.forEach((k, i) => { const o = this.seen.get(k), v = m[i]!; if (o !== 'hit' && !(o === 'near' && v === 'miss')) this.seen.set(k, v); }); this.keys(); this.left = this.left.filter(w => judge(g, split(w)).join() === m.join() && w !== join(g)); this.row++; this.cur = []; this.busy = false;
      if (m.every(v => v === 'hit')) { this.streak++; this.ctx.setScore(this.streak); if (!this.ctx.demo) this.ctx.store.set('streak', this.streak); r.forEach((c, i) => this.time.delayedCall(i * 60, () => this.burst(c.g.x, c.g.y, [C.coral, C.gold, C.blue][i % 3]!, 16, 340))); this.end({ win: true, title: `정답은 ${this.word}`, desc: `${this.row}번 만에 맞혔어요`, primary: '다음 낱말' }, 1100); }
      else if (this.row === 6) { if (!this.ctx.demo) this.ctx.store.set('streak', 0); this.end({ title: `정답은 ${this.word}`, desc: '연승은 끝났지만 새 낱말로 다시 할 수 있어요', primary: '새 낱말' }); }
    });
  }
  bot: string[] = [];
  override auto() { if (this.busy || !this.every(0.13)) return; if (!this.bot.length && !this.cur.length) this.bot = [...split(pick(Math.random, this.left)), '확인']; const k = this.bot.shift(); if (k) this.type(k); }
}
export default phaserGame(Main, 720, 700);
