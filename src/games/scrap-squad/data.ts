import LEVELS from './levels.json';

export interface Level { w: number; ground: [number, number, number][]; plats: [number, number, number][] }
export type Kind = 't' | 'h' | 'r' | 'd' | 'u' | 's' | 'c' | 'v';
export type Prop = 'k' | 'b' | 'x' | 'm' | 'T';
export type Gun = 'P' | 'H' | 'S' | 'R' | 'F';
export interface Spawn { x: number; k: Kind | Prop; h: number; o: string }
export interface Lock { x: number; wave: { k: Kind; side: 1 | -1; t: number }[] }
export interface Mission { name: string; place: string; boss: string; bossHp: number; level: Level; spawns: Spawn[]; locks: Lock[]; music: string }

/** 땅의 바닥 높이가 화면 그림의 300번째 줄 */
export const BASE = 300, SQ = Math.cos(11 * Math.PI / 180);
export const yOf = (h: number) => BASE - h * SQ;
/** x에서 y보다 아래에 있는 가장 가까운 바닥. 없으면 구덩이 */
export function groundAt(l: Level, x: number): number { for (const [a, b, h] of l.ground) if (x >= a && x <= b) return yOf(h); return 999; }
export function floorBelow(l: Level, x: number, y: number, plats = true): number { let f = groundAt(l, x); if (f < y - 9) f = f === 999 ? f : f; if (plats) for (const [a, b, h] of l.plats) if (x >= a && x <= b && yOf(h) >= y - 3 && yOf(h) < f) f = yOf(h); return f; }

export const GUNS: Record<Gun, { name: string; ammo: number; rate: number; dmg: number; c: string }> = {
  P: { name: '권총', ammo: 0, rate: 0.17, dmg: 1, c: '#fff0a0' }, H: { name: '기관총', ammo: 160, rate: 0.075, dmg: 1, c: '#ffe060' }, S: { name: '산탄총', ammo: 24, rate: 0.42, dmg: 5, c: '#ffb050' },
  R: { name: '로켓포', ammo: 24, rate: 0.38, dmg: 5, c: '#ff8a50' }, F: { name: '화염 방사기', ammo: 130, rate: 0.06, dmg: 0.75, c: '#ff7a30' },
};
export const HP: Record<Kind, number> = { t: 2, h: 3, r: 2, d: 2, u: 6, s: 3, c: 3, v: 20 };
export const PTS: Record<Kind, number> = { t: 100, h: 150, r: 150, d: 120, u: 200, s: 120, c: 120, v: 600 };

/** "300t 480d@90 700m:H" : x좌표, 종류, @높이, :덤 */
export function parse(s: string): Spawn[] { return s.trim().split(/\s+/).map(q => { const m = /^(\d+)([a-zT])(?:@(\d+))?(?::(\w))?$/.exec(q)!; return { x: +m[1]!, k: m[2] as Kind, h: +(m[3] ?? 0), o: m[4] ?? '' }; }).sort((a, b) => a.x - b.x); }
/** "t> t< d>" : 오른쪽, 왼쪽에서 차례로 들어온다 */
const wave = (s: string) => s.split(' ').map((q, i) => ({ k: q[0] as Kind, side: (q[1] === '<' ? -1 : 1) as 1 | -1, t: i * 0.75 }));
const M = (i: number, name: string, place: string, boss: string, bossHp: number, music: string, sp: string, locks: [number, string][]): Mission => ({ name, place, boss, bossHp, music, level: LEVELS[i] as unknown as Level, spawns: parse(sp), locks: locks.map(([x, w]) => ({ x, wave: wave(w) })) });
export const MISSIONS: Mission[] = [
  M(0, '모래 속의 신호', '사막 폐허', '전갈 굴착기', 110, 'march', '330t 420m@56:H 470k 560t 620t@26 700t@26 780k@26 860m@26:S 940t 1010d 1060t@56 1120b 1150t 1290t 1350d 1400x@56 1460t 1520t@106 1600u@30 1700t@30 1760b@30 1860t 1920t 1980m@56:H 2040d 2120d 2180t@100 2230k 2300t 2380m:R', [[1120, 't> t> t< d>'], [2000, 't> t> d> t<']]),
  M(1, '두꺼비가 운다', '밀림 유적', '증기 두꺼비', 140, 'march', '280t 320x@56 400c 480t 560h@28 660t@28 720m@28:S 800c@56 860t@56 920k@56 1000t 1060m@56:F 1120h 1180c 1330t 1400u 1460k 1590T 1650c 1700t@56 1760h 1820t@106 1860d 1920c 2040t@30 2120u@30 2180b@30 2260t 2320h 2350x@56 2420c 2480m:H', [[1100, 'c> t> h> c<'], [1960, 't> h> c> t< c>']]),
  M(2, '식지 않는 가마', '제철소', '용광로 거인', 170, 'march', '260t 330s 400m@56:H 480r@106 520b 660t 720t 760r@56 820k 930u@30 1040t@30 1120s 1180t 1220m@56:R 1290s 1340r@106 1380b 1520r@20 1600t@20 1660k@20 1800s 1860h 1930t@56 1980x@56 2040h 2060s 2130u@30 2220m@30:F 2280t@30 2340t 2420r@56 2480k', [[900, 't> s> s< t>'], [1900, 's> r> t> s< h>']]),
  M(3, '눈보라 열차', '설원 철길', '눈보라 비행선', 150, 'march', '280t 340d 420m@56:H 480r@56 560t 620b 740t@28 820u@28 900h@28 960k@28 1040d 1100r@56 1160t 1240x@106 1280t 1400T 1480v 1560d 1600t@56 1660k 1760t@28 1860r@28 1940m@28:R 2040d 2100h 2160t@56 2240r@106 2300v 2400m@106:H 2460t 2540t 2600k', [[1040, 'd> t> r> t< d<'], [2160, 'h> d> t> d< r>']]),
  M(4, '왕관을 쓴 고철', '고철 요새', '고철 대왕', 220, 'march', '240r@56 320t 380h 450k 520u@30 600t@30 660m@30:H 720r@60 800v@60 940s 1000t@56 1050h 1110d 1170x@106 1200s 1310r 1380t@56 1420m@56:S 1470b 1590T 1660u@30 1720v@30 1890h 1950r@56 2000s 2060d 2100m@106:F 2140t 2190u@30 2260h@30 2340t@30 2420v 2500r@56 2560d 2620m:R 2680k', [[900, 't> h> r> s< t<'], [1900, 'v> d> s< r> h>'], [2380, 'c> c< d> s> t<']]),
];
export const UPS = [{ id: 'hp', title: '두꺼운 조끼', desc: '체력이 한 칸 늘어요' }, { id: 'nade', title: '큰 폭탄 가방', desc: '폭탄을 5개 더 들고 시작해요' }, { id: 'gun', title: '개조 권총', desc: '권총을 더 빠르게 쏴요' }, { id: 'ammo', title: '탄띠 두 줄', desc: '주운 무기의 탄이 절반 더 많아요' }, { id: 'leg', title: '용수철 신발', desc: '더 빨리 달리고 높이 뛰어요' }];
