export type Grid = number[]; // 16칸, 0 빈칸, 값은 지수(1=2, 2=4)
export type D = 'left' | 'right' | 'up' | 'down';
export interface Move { from: number; to: number; merged: boolean }
const line = (d: D, i: number) => [0, 1, 2, 3].map(k => (d === 'left' ? i * 4 + k : d === 'right' ? i * 4 + 3 - k : d === 'up' ? k * 4 + i : (3 - k) * 4 + i));
export function slide(g: Grid, d: D): { grid: Grid; moves: Move[]; gain: number; changed: boolean } {
  const n: Grid = Array(16).fill(0), moves: Move[] = []; let gain = 0, changed = false;
  for (let i = 0; i < 4; i++) {
    const L = line(d, i); let w = 0, can = false;
    for (const p of L) {
      const v = g[p]!; if (!v) continue;
      if (can && n[L[w - 1]!] === v) { const t = L[w - 1]!; n[t] = v + 1; gain += 2 ** (v + 1); moves.push({ from: p, to: t, merged: true }); can = false; changed = true; }
      else { const t = L[w++]!; n[t] = v; moves.push({ from: p, to: t, merged: false }); can = true; if (t !== p) changed = true; }
    }
  }
  return { grid: n, moves, gain, changed };
}
export const stuck = (g: Grid) => (['left', 'right', 'up', 'down'] as D[]).every(d => !slide(g, d).changed);
export function add(g: Grid, r: () => number): number { const e = g.flatMap((v, i) => (v ? [] : [i])); if (!e.length) return -1; const i = e[Math.floor(r() * e.length)]!; g[i] = r() < 0.9 ? 1 : 2; return i; }
