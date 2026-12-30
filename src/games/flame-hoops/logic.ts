/** 코트: x 60~940, z 0(뒤)~114(앞). 골대는 x 105와 895, 높이 98 */
export const CX = 500, X0 = 60, X1 = 940, Z1 = 114, ZM = 57, RIM = 98;
export const hoopX = (side: 0 | 1) => (side === 0 ? 895 : 105);
export interface Stat { spd: number; three: number; mid: number; dunk: number; steal: number; block: number; h: number }
export interface Man { id: string; name: string; pos: string; st: Stat }
const S = (spd: number, three: number, mid: number, dunk: number, steal: number, block: number, h: number): Stat => ({ spd, three, mid, dunk, steal, block, h });
export const HOME: Man[] = [{ id: 'bb_onyu', name: '차온유', pos: '가드', st: S(1.12, 0.62, 0.66, 0.2, 0.62, 0.3, 66) }, { id: 'bb_kangu', name: '서강우', pos: '포워드', st: S(1.04, 0.48, 0.64, 0.85, 0.48, 0.5, 72) }, { id: 'bb_daesan', name: '마대산', pos: '센터', st: S(0.92, 0.22, 0.56, 0.95, 0.32, 0.78, 80) }];
export interface Team { name: string; city: string; c: string; ai: number; big: boolean; men: Man[]; line: string }
const M = (id: string, name: string, pos: string, st: Stat): Man => ({ id, name, pos, st });
export const TEAMS: Team[] = [
  { name: '물결고', city: '연습 경기', c: '#2f8fd8', ai: 0.2, big: false, line: '빠르지만 슛이 서툴러요', men: [M('bb_r1', '오하진', '가드', S(1.0, 0.4, 0.5, 0.1, 0.36, 0.2, 66)), M('bb_r6', '문결', '포워드', S(0.98, 0.36, 0.5, 0.4, 0.34, 0.34, 68)), M('bb_r3', '구대로', '센터', S(0.84, 0.1, 0.46, 0.6, 0.2, 0.5, 80))] },
  { name: '대나무고', city: '지역 예선', c: '#2fa860', ai: 0.4, big: false, line: '손이 빨라 공을 잘 뺏어요', men: [M('bb_r6', '윤죽', '가드', S(1.08, 0.46, 0.54, 0.3, 0.62, 0.3, 68)), M('bb_r2', '한마루', '포워드', S(1.02, 0.4, 0.56, 0.6, 0.55, 0.42, 72)), M('bb_r4', '도건', '센터', S(0.94, 0.3, 0.52, 0.7, 0.4, 0.56, 74))] },
  { name: '천둥공고', city: '지역 결승', c: '#e8b020', ai: 0.58, big: false, line: '골 밑이 강하고 덩크가 많아요', men: [M('bb_r2', '배천', '가드', S(1.02, 0.44, 0.58, 0.7, 0.46, 0.44, 72)), M('bb_r4', '양우레', '포워드', S(1.04, 0.42, 0.6, 0.9, 0.42, 0.58, 74)), M('bb_r3', '석강', '센터', S(0.9, 0.2, 0.56, 0.98, 0.3, 0.82, 82))] },
  { name: '은하예고', city: '전국 준결승', c: '#8a4ad8', ai: 0.76, big: true, line: '멀리서 던지는 슛이 무서워요', men: [M('bb_r5', '백도하', '가드', S(1.1, 0.74, 0.7, 0.4, 0.5, 0.36, 72)), M('bb_r1', '심온', '포워드', S(1.06, 0.66, 0.68, 0.3, 0.5, 0.36, 67)), M('bb_r4', '노을찬', '센터', S(1.0, 0.56, 0.64, 0.82, 0.42, 0.62, 74))] },
  { name: '제왕고', city: '전국 결승', c: '#d82f3a', ai: 0.95, big: true, line: '약점이 없는 전국 최강이에요', men: [M('bb_r5', '백승조', '포워드', S(1.13, 0.68, 0.74, 0.9, 0.6, 0.6, 73)), M('bb_r2', '강태산', '가드', S(1.12, 0.6, 0.7, 0.86, 0.62, 0.54, 73)), M('bb_r3', '금강', '센터', S(0.98, 0.3, 0.64, 1, 0.42, 0.92, 84))] },
];
export const dist = (x: number, z: number, hx: number) => Math.hypot(x - hx, (z - ZM) * 1.7);
export const isThree = (x: number, z: number, hx: number) => dist(x, z, hx) > 208;
/** 놓는 순간의 정확도: 0 놓침 ~ 1 완벽. t는 뛰고 나서 놓을 때까지의 시간 */
export const APEX = 0.34;
export const timing = (t: number) => { const e = Math.abs(t - APEX); return e < 0.05 ? 1 : e < 0.12 ? 0.7 : e < 0.2 ? 0.35 : 0; };
/** 슛 성공률. open은 가장 가까운 수비와의 거리 */
export function shotChance(st: Stat, x: number, z: number, hx: number, open: number, t: number): number {
  const d = dist(x, z, hx), three = isThree(x, z, hx), base = d < 60 ? 0.86 : three ? st.three : st.mid + (0.12 * (208 - d)) / 208, guard = open < 18 ? 0.42 : open < 34 ? 0.24 : open < 56 ? 0.08 : 0, far = d > 330 ? (d - 330) / 260 : 0; if (t >= 1) return Math.max(0.05, Math.min(0.97, base * 1.34 - guard * 0.7 - far)); return Math.max(0.02, Math.min(0.92, base * (0.35 + t * 0.85) - guard - far));
}
/** 뺏기 성공률 */
export const stealChance = (d: Stat, o: Stat, gap: number, face: boolean) => (gap > 30 ? 0 : Math.max(0.05, 0.3 + (d.steal - o.steal) * 0.5 + (face ? 0.12 : -0.06) - gap * 0.006));
/** 공이 떨어지는 곳 */
export const rebound = (hx: number, d: number, r: () => number) => ({ x: hx + (hx > CX ? -1 : 1) * (14 + r() * 40 + d * 0.12), z: ZM + (r() - 0.5) * 80 });
