import { seeded } from '../../core/rng';
/** 당기고 미는 힘(m/s²), 공기 저항, 시작 속도(m/s) */
export const PULL = 8.5, DRAG = 0.00068, START = 17;
/** i번째 고리의 위치. 갈수록 사이가 벌어지지만 속도가 더 빨리 올라 간격(초)은 짧아진다. */
export const ringAt = (i: number) => 40 + i * 24 + Math.min(i, 90) * Math.min(i, 90) * 0.17;
const r = seeded(77), COLORS = Array.from({ length: 401 }, (_, i) => ({ i, r: r() })).reduce<number[]>((o, { i, r }) => { const p = o[i - 1] ?? 1; o.push(r < Math.min(0.5, Math.max(0, (i - 9) * 0.022)) ? p : p ^ 1); return o; }, []);
/** 처음에는 색이 번갈아 나오고, 뒤로 갈수록 같은 색이 이어져 한 번 더 바꿔야 한다. */
export const colorAt = (i: number) => COLORS[i]!;
/** 늘 제때 바꾼다면 i번째 고리에서의 속도(m/s) */
export function ideal(i: number) { let v = START, s = 0; const end = ringAt(i), dt = 1 / 60; while (s < end) { v += (PULL - DRAG * v * v) * dt; s += v * dt; } return v; }
/** n번째 문에 필요한 km/h. 이상적인 속도의 58%에서 84%까지 오른다. */
export const gateSpeed = (n: number) => Math.round((ideal(n * 16) * 3.6 * Math.min(0.84, 0.54 + n * 0.04)) / 5) * 5;
