export const W = 7, H = 8, KINDS = 6;
/** 종류 0~5. 특수: +10 가로줄, +20 세로줄, 99 무지개 */
export type G = number[];
export const kind = (v: number) => (v === 99 ? -1 : v % 10);
export const near = (a: number, b: number) => (Math.abs(a - b) === 1 && Math.floor(a / W) === Math.floor(b / W)) || Math.abs(a - b) === W;
export function runs(g: G): number[][] {
  const o: number[][] = [];
  const scan = (list: number[]) => { let s = 0; for (let i = 1; i <= list.length; i++) { const same = i < list.length && kind(g[list[i]!]!) >= 0 && kind(g[list[i]!]!) === kind(g[list[s]!]!); if (!same) { if (i - s >= 3) o.push(list.slice(s, i)); s = i; } } };
  for (let y = 0; y < H; y++) scan(Array.from({ length: W }, (_, x) => y * W + x));
  for (let x = 0; x < W; x++) scan(Array.from({ length: H }, (_, y) => y * W + x));
  return o;
}
export const swap = (g: G, a: number, b: number) => { const n = g.slice(); [n[a], n[b]] = [n[b]!, n[a]!]; return n; };
/** 특수 보석까지 번지는 칸을 모두 구한다. */
export function spread(g: G, start: Iterable<number>, rainbow = -1): Set<number> {
  const out = new Set<number>(), q = [...start];
  while (q.length) {
    const i = q.pop()!; if (out.has(i)) continue; out.add(i); const v = g[i]!;
    if (v === 99) { const k = rainbow >= 0 ? rainbow : kind(g[i - 1] ?? g[i + 1] ?? 0); g.forEach((u, j) => { if (kind(u) === k) q.push(j); }); }
    else if (v >= 20) for (let y = 0; y < H; y++) q.push(y * W + (i % W));
    else if (v >= 10) for (let x = 0; x < W; x++) q.push(Math.floor(i / W) * W + x);
  }
  return out;
}
export function hint(g: G): [number, number] | null {
  let best: [number, number] | null = null, bv = 0;
  for (let i = 0; i < W * H; i++) for (const j of [i + 1, i + W]) { if (j >= W * H || !near(i, j)) continue; const v = g[i] === 99 || g[j] === 99 ? 20 : runs(swap(g, i, j)).flat().length; if (v > bv) { bv = v; best = [i, j]; } }
  return best;
}
export function fresh(r: () => number): G { for (;;) { const g: G = []; for (let i = 0; i < W * H; i++) { let v; do v = Math.floor(r() * KINDS); while ((i % W > 1 && g[i - 1] === v && g[i - 2] === v) || (i >= 2 * W && g[i - W] === v && g[i - 2 * W] === v)); g.push(v); } if (hint(g)) return g; } }
export const target = (stage: number) => 1200 * stage + 300 * stage * (stage - 1);
