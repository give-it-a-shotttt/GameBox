export const COLS = 9, ROWS = 10;
/** 꺾이는 지점만 적은 길. 시작과 끝은 판 바깥 */
export const MAPS: [number, number][][] = [
  [[1, -1], [1, 2], [7, 2], [7, 5], [1, 5], [1, 8], [7, 8], [7, 10]],
  [[4, -1], [4, 1], [1, 1], [1, 4], [7, 4], [7, 7], [3, 7], [3, 10]],
  [[7, -1], [7, 3], [4, 3], [4, 1], [1, 1], [1, 6], [5, 6], [5, 8], [2, 8], [2, 10]],
];
export function cellsOf(m: [number, number][]): Set<number> { const s = new Set<number>(); for (let i = 1; i < m.length; i++) { let [x, y] = m[i - 1]!; const [X, Y] = m[i]!; for (;;) { if (x >= 0 && y >= 0 && x < COLS && y < ROWS) s.add(y * COLS + x); if (x === X && y === Y) break; x += Math.sign(X - x); y += Math.sign(Y - y); } } return s; }
export function at(m: [number, number][], d: number): { x: number; y: number; done: boolean } { for (let i = 1; i < m.length; i++) { const [a, b] = m[i - 1]!, [c, e] = m[i]!, L = Math.abs(c - a) + Math.abs(e - b); if (d <= L) return { x: a + Math.sign(c - a) * d, y: b + Math.sign(e - b) * d, done: false }; d -= L; } const [x, y] = m[m.length - 1]!; return { x, y, done: true }; }
export type Kind = 'ant' | 'beetle' | 'fly' | 'boss';
/** 물결 구성. 물결이 오를수록 수와 체력이 함께 는다. */
export function wave(n: number): { k: Kind; hp: number; gap: number }[] {
  const g = 1.17 ** (n - 1), o: { k: Kind; hp: number; gap: number }[] = [];
  if (n % 5 === 0) o.push({ k: 'boss', hp: 260 * g, gap: 1.5 });
  const c = 6 + Math.floor(n * 1.1); for (let i = 0; i < c; i++) { const k: Kind = n > 2 && i % 4 === 3 ? 'beetle' : n > 4 && i % 3 === 1 ? 'fly' : 'ant'; o.push({ k, hp: (k === 'beetle' ? 52 : k === 'fly' ? 17 : 22) * g, gap: Math.max(0.28, 0.85 - n * 0.022) }); }
  return o;
}
