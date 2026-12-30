export type El = 'cut' | 'charm' | 'shot';
export type Pid = 'A' | 'B' | 'C';
export type Tgt = 'body' | Pid;
export type Kind = 'smash' | 'wave' | 'orbs' | 'breath' | 'rain';
export interface Move { name: string; part?: Pid; kind: Kind; hits: number[]; dmg: number; all?: boolean }
export interface Boss { name: string; sub: string; hp: number; parts: Record<Pid, { name: string; hp: number; weak: El }>; moves: Move[]; trait: string; hint: string; c: string; air: 'fly' | 'ember' | 'wisp' | 'leaf' | 'petal' | 'spark' | 'snow' | 'dust' | 'mist' | 'soul' }
export const EL: Record<El, string> = { cut: '칼', charm: '부적', shot: '총' };
const P = (name: string, hp: number, weak: El) => ({ name, hp, weak });
/** hits는 앞 공격이 닿은 뒤 다음 공격이 닿기까지 걸리는 시간(초) */
export const BOSSES: Boss[] = [
  { name: '돌장승', sub: '숲길을 지키던 바위 거인', hp: 230, trait: '', hint: '팔을 부수면 그 팔로 하던 공격을 못 해요', c: '#6ff0ff', air: 'fly', parts: { A: P('갓', 44, 'shot'), B: P('바위 팔', 60, 'cut'), C: P('붉은 기둥', 56, 'charm') }, moves: [{ name: '바위 주먹', part: 'B', kind: 'smash', hits: [1], dmg: 15 }, { name: '기둥 휘두르기', part: 'C', kind: 'wave', hits: [1.1], dmg: 11, all: true }, { name: '박치기', kind: 'smash', hits: [0.9], dmg: 11 }] },
  { name: '불가사리', sub: '쇠를 먹고 자란 짐승', hp: 280, trait: 'armor', hint: '등갑이 있으면 몸통 피해가 절반이에요', c: '#ff9a3d', air: 'ember', parts: { A: P('쇠 코', 60, 'cut'), B: P('등갑', 76, 'shot'), C: P('철퇴 꼬리', 56, 'charm') }, moves: [{ name: '코 내려치기', part: 'A', kind: 'smash', hits: [0.95], dmg: 18 }, { name: '철퇴 꼬리', part: 'C', kind: 'smash', hits: [0.8, 0.5], dmg: 10 }, { name: '쇳물 뿜기', kind: 'breath', hits: [1.1], dmg: 13, all: true }] },
  { name: '어둑시니', sub: '쳐다볼수록 커지는 그림자', hp: 320, trait: 'grow', hint: '붉은 눈이 있으면 차례마다 더 세져요', c: '#b060ff', air: 'wisp', parts: { A: P('붉은 눈', 64, 'shot'), B: P('왼손', 66, 'cut'), C: P('오른손', 66, 'charm') }, moves: [{ name: '그림자 손톱', part: 'B', kind: 'smash', hits: [0.8, 0.45], dmg: 11 }, { name: '움켜쥐기', part: 'C', kind: 'smash', hits: [1.25], dmg: 21 }, { name: '어둠 삼키기', kind: 'orbs', hits: [1, 0.35, 0.35], dmg: 7 }] },
  { name: '구미호', sub: '구슬을 문 아홉 꼬리 여우', hp: 340, trait: 'heal', hint: '여우구슬이 있으면 차례마다 몸을 고쳐요', c: '#6fe0ff', air: 'leaf', parts: { A: P('앞 꼬리', 70, 'cut'), B: P('뒤 꼬리', 70, 'charm'), C: P('여우구슬', 58, 'shot') }, moves: [{ name: '여우불', part: 'C', kind: 'orbs', hits: [0.9, 0.4, 0.4], dmg: 8 }, { name: '꼬리 부채', part: 'A', kind: 'wave', hits: [0.9, 0.55], dmg: 8, all: true }, { name: '홀리는 불꽃', part: 'B', kind: 'rain', hits: [1.1, 0.3], dmg: 8, all: true }, { name: '물어뜯기', kind: 'smash', hits: [0.75], dmg: 17 }] },
  { name: '해태', sub: '궁궐 마당의 불 먹는 수호자', hp: 390, trait: 'bell', hint: '방울이 울릴 때마다 기력을 하나 잃어요', c: '#ffb040', air: 'petal', parts: { A: P('외뿔', 72, 'charm'), B: P('앞발', 76, 'cut'), C: P('방울', 60, 'shot') }, moves: [{ name: '앞발 찍기', part: 'B', kind: 'wave', hits: [1, 0.6], dmg: 10, all: true }, { name: '뿔 돌진', part: 'A', kind: 'smash', hits: [0.7], dmg: 24 }, { name: '불 토하기', kind: 'breath', hits: [1, 0.4], dmg: 9, all: true }] },
  { name: '두억시니', sub: '장터를 삼킨 도깨비 대장', hp: 430, trait: 'rage', hint: '뿔이 있으면 체력이 절반 아래일 때 더 난폭해져요', c: '#ff6a48', air: 'ember', parts: { A: P('두 뿔', 80, 'shot'), B: P('가시 방망이', 84, 'charm'), C: P('왼주먹', 74, 'cut') }, moves: [{ name: '방망이 두 방', part: 'B', kind: 'smash', hits: [1, 0.7], dmg: 15 }, { name: '땅 가르기', part: 'C', kind: 'wave', hits: [1.2], dmg: 15, all: true }, { name: '박치기 세 번', kind: 'smash', hits: [0.8, 0.45, 0.65], dmg: 9 }] },
  { name: '장산범', sub: '눈밭에서 소리를 흉내 내는 범', hp: 460, trait: 'hide', hint: '갈기가 있으면 막을 때 고리가 중간에 사라져요', c: '#c8e0ff', air: 'snow', parts: { A: P('갈기', 82, 'charm'), B: P('발톱', 84, 'cut'), C: P('꼬리', 74, 'shot') }, moves: [{ name: '세 갈래 발톱', part: 'B', kind: 'smash', hits: [0.8, 0.35, 0.6], dmg: 11 }, { name: '꼬리 눈보라', part: 'C', kind: 'rain', hits: [1.1, 0.5], dmg: 10, all: true }, { name: '흉내 울음', kind: 'wave', hits: [1.3], dmg: 14, all: true }] },
  { name: '삼족오', sub: '해를 물고 나는 세 발 까마귀', hp: 480, trait: 'fly', hint: '날개를 하나라도 부수기 전에는 칼이 몸통에 잘 안 닿아요', c: '#ffb42e', air: 'dust', parts: { A: P('왼 날개', 88, 'shot'), B: P('오른 날개', 88, 'charm'), C: P('셋째 발', 80, 'cut') }, moves: [{ name: '해 깃털', part: 'A', kind: 'rain', hits: [0.9, 0.35, 0.35], dmg: 8, all: true }, { name: '햇살 바람', part: 'B', kind: 'breath', hits: [1.2, 0.5], dmg: 12, all: true }, { name: '세 발 채기', part: 'C', kind: 'smash', hits: [0.7, 0.4], dmg: 15 }, { name: '부리 찍기', kind: 'smash', hits: [0.65], dmg: 25 }] },
  { name: '이무기', sub: '폭포 아래 천 년을 기다린 뱀', hp: 540, trait: 'orb', hint: '여의주가 있으면 세 번째 차례마다 큰 공격을 해요', c: '#6cf0d0', air: 'mist', parts: { A: P('두 뿔', 88, 'charm'), B: P('꼬리', 90, 'cut'), C: P('여의주', 84, 'shot') }, moves: [{ name: '꼬리 채찍', part: 'B', kind: 'wave', hits: [0.8, 0.8], dmg: 12, all: true }, { name: '뿔 벼락', part: 'A', kind: 'rain', hits: [0.9, 0.3, 0.6], dmg: 9, all: true }, { name: '물어 삼키기', kind: 'smash', hits: [0.9], dmg: 28 }] },
  { name: '그믐대왕', sub: '달을 훔쳐 간 저승의 왕', hp: 640, trait: 'king', hint: '체력이 절반이 되면 부서진 곳을 한 번 되살려요', c: '#c070ff', air: 'soul', parts: { A: P('면류관', 96, 'shot'), B: P('심판의 철퇴', 96, 'cut'), C: P('뼈 손', 90, 'charm') }, moves: [{ name: '심판', part: 'B', kind: 'smash', hits: [1.2, 0.4], dmg: 19 }, { name: '저승 불', part: 'C', kind: 'orbs', hits: [0.8, 0.35, 0.35, 0.6], dmg: 9 }, { name: '그믐밤', part: 'A', kind: 'rain', hits: [1, 0.4, 0.4], dmg: 10, all: true }, { name: '무너지는 전각', kind: 'wave', hits: [1.1, 0.7], dmg: 13, all: true }] },
];
export interface Skill { name: string; desc: string; cost: number; pow: number; el?: El; aim: 'one' | 'all' | 'self' | 'team'; icon: string; hits?: number }
export const HEROES: { id: string; name: string; hp: number; el: El; skills: Skill[] }[] = [
  { id: 'haram', name: '하람', hp: 110, el: 'cut', skills: [
    { name: '베기', desc: '한 곳을 베고 기력 1을 얻어요', cost: 0, pow: 20, el: 'cut', aim: 'one', icon: 'sword' }, { name: '연속 베기', desc: '한 곳을 세 번 베요', cost: 2, pow: 46, el: 'cut', aim: 'one', icon: 'multi', hits: 3 },
    { name: '갑옷 깨기', desc: '부위에 큰 피해를 줘요', cost: 3, pow: 52, el: 'cut', aim: 'one', icon: 'break' }, { name: '앞막이', desc: '공격을 대신 받고 피해를 반으로 줄여요. 기력 +1', cost: 0, pow: 0, aim: 'self', icon: 'shield' }] },
  { id: 'dallae', name: '달래', hp: 86, el: 'charm', skills: [
    { name: '부적', desc: '한 곳에 부적을 날리고 기력 1을 얻어요', cost: 0, pow: 17, el: 'charm', aim: 'one', icon: 'charm' }, { name: '불꽃 부적', desc: '몸통과 모든 부위를 태워요', cost: 3, pow: 24, el: 'charm', aim: 'all', icon: 'flame' },
    { name: '치유굿', desc: '모두의 체력을 채우고 쓰러진 사람을 일으켜요', cost: 3, pow: 34, aim: 'team', icon: 'heal' }, { name: '결계', desc: '이번 적 공격의 피해를 크게 줄여요', cost: 2, pow: 0, aim: 'team', icon: 'ward' }] },
  { id: 'duman', name: '두만', hp: 98, el: 'shot', skills: [
    { name: '쏘기', desc: '한 곳을 쏘고 기력 1을 얻어요', cost: 0, pow: 18, el: 'shot', aim: 'one', icon: 'gun' }, { name: '조준 사격', desc: '정확히 맞히면 피해가 훨씬 커져요', cost: 2, pow: 40, el: 'shot', aim: 'one', icon: 'aim' },
    { name: '산탄', desc: '몸통과 모든 부위를 쏴요', cost: 3, pow: 25, el: 'shot', aim: 'all', icon: 'scatter' }, { name: '덫', desc: '적의 다음 차례를 건너뛰어요. 싸움마다 한 번', cost: 4, pow: 0, aim: 'team', icon: 'trap' }] },
];
export const PERKS: { id: string; title: string; desc: string }[] = [
  { id: 'pow', title: '달군 칼날', desc: '모든 공격의 피해가 12% 늘어요' }, { id: 'hp', title: '단단한 몸', desc: '모두의 최대 체력이 18 늘어요' }, { id: 'eye', title: '밝은 눈', desc: '완벽 판정이 넓어져요' }, { id: 'sp', title: '깊은 숨', desc: '기력 2를 더 가지고 시작해요' },
  { id: 'weak', title: '약점 읽기', desc: '약점을 찌르면 피해가 25% 더 늘어요' }, { id: 'star', title: '혼불 조각', desc: '별 하나를 가지고 시작해요' }, { id: 'mend', title: '약초 주머니', desc: '거인의 공격이 끝날 때마다 체력 4를 되찾아요' }, { id: 'part', title: '쇠망치', desc: '부위에 주는 피해가 20% 늘어요' },
];
export const SPMAX = 8, STARS = 3;
export const windows = (eye: number) => ({ perfect: 0.075 + eye * 0.02, good: 0.17 + eye * 0.02 });
export const judge = (off: number, eye = 0): 0 | 1 | 2 => (Math.abs(off) <= windows(eye).perfect ? 2 : Math.abs(off) <= windows(eye).good ? 1 : 0);
export interface Hit { to: Tgt; dmg: number; weak: boolean; broke: boolean }
export interface Plan { move: Move; target: number; big: boolean }
export class Battle {
  boss: Boss; bhp: number; bmax: number; parts: Record<Pid, { hp: number; max: number; broken: boolean }>; hp: number[]; max: number[]; sp = 3; star = 0; turn = 0; acted = [false, false, false]; taunt = false; ward = false; stun = false; trap = false; grow = 0; revived = false; next!: Plan;
  constructor(public stage: number, public perks: string[] = [], private rnd: () => number = Math.random) {
    const b = this.boss = BOSSES[stage]!; this.bhp = this.bmax = Math.round(b.hp * (1.75 + stage * 0.05)); const mk = (p: Pid) => ({ hp: Math.round(b.parts[p].hp * 1.3), max: Math.round(b.parts[p].hp * 1.3), broken: false }); this.parts = { A: mk('A'), B: mk('B'), C: mk('C') };
    this.max = HEROES.map(h => h.hp + this.n('hp') * 18); this.hp = [...this.max]; this.sp = Math.min(SPMAX, 3 + this.n('sp') * 2); this.star = Math.min(STARS, this.n('star')); this.plan();
  }
  n(id: string) { return this.perks.filter(p => p === id).length; }
  alive(i: number) { return this.hp[i]! > 0; }
  get won() { return this.bhp <= 0; } get lost() { return this.hp.every(h => h <= 0); }
  can(h: number, s: number) { const k = HEROES[h]!.skills[s]!; return this.alive(h) && k.cost <= this.sp && !(k.icon === 'trap' && this.trap); }
  /** 다음 공격을 미리 정한다. 부서진 부위의 공격은 고르지 않는다 */
  plan() { const live = [0, 1, 2].filter(i => this.alive(i)), ms = this.boss.moves.filter(m => !m.part || !this.parts[m.part].broken); let move = ms[Math.floor(this.rnd() * ms.length)]!; if (this.next && ms.length > 1 && move === this.next.move) move = ms[(ms.indexOf(move) + 1) % ms.length]!; const big = this.boss.trait === 'orb' && this.turn % 3 === 2 && !this.parts.C.broken; this.next = { move: big ? { name: '용이 되는 꿈', kind: 'breath', hits: [1.5, 0.5], dmg: 21, all: true } : move, target: live[Math.floor(this.rnd() * live.length)] ?? 0, big }; }
  private hurt(to: Tgt, base: number, el: El, extra = 1): Hit {
    const p = to === 'body' ? null : this.parts[to], weak = !!p && this.boss.parts[to as Pid].weak === el; let d = base * extra * (1 + this.n('pow') * 0.12) * (weak ? 1.5 + this.n('weak') * 0.25 : 1); if (p) d *= 1 + this.n('part') * 0.2;
    if (!p) { if (this.boss.trait === 'armor' && !this.parts.B.broken) d *= 0.5; if (this.boss.trait === 'fly' && el === 'cut' && !this.parts.A.broken && !this.parts.B.broken) d *= 0.5; }
    d = Math.max(1, Math.round(d)); let broke = false; if (p) { p.hp -= d; if (p.hp <= 0) { p.hp = 0; p.broken = broke = true; this.star = Math.min(STARS, this.star + 1); if (this.next.move.part === (to as Pid)) this.stun = true; } this.bhp = Math.max(0, this.bhp - Math.round(d * 0.35) - (broke ? Math.round(this.bmax * 0.06) : 0)); } else this.bhp = Math.max(0, this.bhp - d); return { to, dmg: d, weak, broke };
  }
  /** g: 0 놓침, 1 좋음, 2 완벽 */
  act(h: number, s: number, to: Tgt, g: 0 | 1 | 2): { hits: Hit[]; heal: number[] } {
    const k = HEROES[h]!.skills[s]!, hits: Hit[] = [], heal = [0, 0, 0]; if (to !== 'body' && this.parts[to].broken) to = 'body'; this.sp = Math.min(SPMAX, this.sp - k.cost + (k.cost ? 0 : 1)); this.acted[h] = true; let q = [0.75, 1.1, 1.45][g]!;
    if (k.icon === 'aim') q = [0.7, 1.15, 1.85][g]!; if (k.icon === 'break' && to !== 'body') q *= 1.35;
    if (k.aim === 'one') hits.push(this.hurt(to, k.pow, k.el!, q)); else if (k.aim === 'all') for (const t of ['A', 'B', 'C', 'body'] as Tgt[]) { if (t === 'body' || !this.parts[t].broken) hits.push(this.hurt(t, k.pow, k.el!, q)); }
    else if (k.icon === 'shield') this.taunt = true; else if (k.icon === 'ward') this.ward = true; else if (k.icon === 'trap') { this.stun = this.trap = true; }
    else for (let i = 0; i < 3; i++) { const v = Math.round(k.pow * q * (this.hp[i]! <= 0 ? 0.6 : 1)); heal[i] = Math.min(this.max[i]! - Math.max(0, this.hp[i]!), v); this.hp[i] = Math.max(0, this.hp[i]!) + heal[i]!; }
    return { hits, heal };
  }
  /** 별 셋을 모아 셋이 함께 친다 */
  burst(g: number[]): Hit[] { this.star = 0; const q = 1 + g.reduce((a, b) => a + b, 0) / 12; const out: Hit[] = []; for (const [t, el] of [['A', 'cut'], ['B', 'charm'], ['C', 'shot']] as [Pid, El][]) if (!this.parts[t].broken) out.push(this.hurt(t, 34, el, q)); const b = Math.round(105 * q * (1 + this.n('pow') * 0.12)); this.bhp = Math.max(0, this.bhp - b); out.push({ to: 'body', dmg: b, weak: true, broke: false }); return out; }
  get done() { return [0, 1, 2].every(i => this.acted[i] || !this.alive(i)); }
  /** 적 차례가 시작될 때의 특성. 알림 글을 돌려준다 */
  upkeep(): string { const t = this.boss.trait; if (t === 'grow' && !this.parts.A.broken) { this.grow++; return '어둑시니가 더 커졌어요'; } if (t === 'heal' && !this.parts.C.broken && this.bhp < this.bmax) { this.bhp = Math.min(this.bmax, this.bhp + Math.round(this.bmax * 0.035)); return '여우구슬이 상처를 고쳤어요'; } if (t === 'bell' && !this.parts.C.broken && this.sp > 0) { this.sp--; return '방울 소리에 기력을 잃었어요'; } return ''; }
  /** 공격 하나가 닿을 때 */
  bossHit(targets: number[], g: (0 | 1 | 2)[]): { i: number; dmg: number }[] {
    let d = this.next.move.dmg * (1.15 + this.stage * 0.12) * (1 + this.grow * 0.07); if (this.boss.trait === 'rage' && !this.parts.A.broken && this.bhp < this.bmax / 2) d *= 1.25; if (this.ward) d *= 0.45;
    return targets.map((i, k) => { let v = d * [1, 0.5, 0][g[k] ?? 0]!; if (this.taunt && i === 0) v *= 0.5; const n = Math.round(v); this.hp[i] = Math.max(0, this.hp[i]! - n); if (g[k] === 2) this.sp = Math.min(SPMAX, this.sp + 1); return { i, dmg: n }; });
  }
  targets(): number[] { const n = this.next; if (n.move.all) return [0, 1, 2].filter(i => this.alive(i)); return [this.taunt && this.alive(0) ? 0 : this.alive(n.target) ? n.target : [0, 1, 2].find(i => this.alive(i))!]; }
  /** 다음 바퀴 준비. 그믐대왕이 되살아난 부위를 돌려준다 */
  endTurn(): Pid[] { this.turn++; this.acted = [false, false, false]; this.taunt = this.ward = this.stun = false; const m = this.n('mend') * 4; if (m) this.hp = this.hp.map((h, i) => (h > 0 ? Math.min(this.max[i]!, h + m) : h)); this.sp = Math.min(SPMAX, this.sp + 1); const back: Pid[] = []; if (this.boss.trait === 'king' && !this.revived && this.bhp < this.bmax / 2) { this.revived = true; for (const p of ['A', 'B', 'C'] as Pid[]) if (this.parts[p].broken) { this.parts[p].broken = false; this.parts[p].hp = Math.round(this.parts[p].max * 0.6); back.push(p); } } this.plan(); return back; }
}
/** 자동 전투. 균형 검사와 시연에 쓴다 */
export function pick(b: Battle, h: number): { s: number; to: Tgt } {
  const el = HEROES[h]!.el, open = (['A', 'B', 'C'] as Pid[]).filter(p => !b.parts[p].broken), low = b.hp.filter(x => x <= 0).length > 0 || b.hp.reduce((a, x) => a + x, 0) < b.max.reduce((a, x) => a + x, 0) * 0.55, key = { armor: 'B', grow: 'A', heal: 'C', bell: 'C', fly: 'A', orb: 'C' }[b.boss.trait] as Pid | undefined;
  const to = (key && open.includes(key) ? key : open.find(p => b.boss.parts[p].weak === el) ?? open.sort((x, y) => b.parts[x].hp - b.parts[y].hp)[0] ?? 'body') as Tgt; if (h === 1 && low && b.can(1, 2)) return { s: 2, to: 'body' }; if (h === 2 && b.next.big && b.can(2, 3)) return { s: 3, to: 'body' }; if (h === 1 && b.next.move.all && b.can(1, 3) && b.sp < 5) return { s: 3, to: 'body' }; if (h === 0 && b.can(0, 2) && to !== 'body') return { s: 2, to }; if (h !== 1 && b.can(h, 1)) return { s: 1, to }; return { s: 0, to };
}
export function autoFight(stage: number, perks: string[], rnd: () => number, skill: [number, number]): { win: boolean; turns: number } {
  const b = new Battle(stage, perks, rnd), g = (): 0 | 1 | 2 => { const r = rnd(); return r < skill[0] ? 2 : r < skill[0] + skill[1] ? 1 : 0; };
  while (b.turn < 60) { for (let h = 0; h < 3; h++) { if (!b.alive(h)) continue; if (b.star >= STARS) { b.burst([g(), g(), g()]); if (b.won) return { win: true, turns: b.turn + 1 }; } const p = pick(b, h); b.act(h, p.s, p.to, g()); if (b.won) return { win: true, turns: b.turn + 1 }; } if (!b.stun) { b.upkeep(); for (let k = 0; k < b.next.move.hits.length; k++) { const t = b.targets(); b.bossHit(t, t.map(g)); if (b.lost) return { win: false, turns: b.turn + 1 }; } } b.endTurn(); } return { win: false, turns: 60 };
}
