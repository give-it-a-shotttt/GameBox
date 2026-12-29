import { seeded, int, shuffle } from '../../core/rng';
/** 칸마다 열린 방향 비트: 1 위, 2 오른쪽, 4 아래, 8 왼쪽 */
export interface Level { w: number; h: number; cells: number[]; solved: number[]; src: number }
export const rot = (m: number) => ((m << 1) | (m >> 3)) & 15;
export function sizeFor(lv: number): [number, number] { const s = Math.min(7, 3 + Math.floor((lv + 1) / 4)); return [s, Math.min(9, s + (lv % 2) + (lv > 12 ? 1 : 0))]; }
export function level(lv: number): Level {
  const r = seeded(lv * 6007 + 11), [w, h] = sizeFor(lv), n = w * h, solved = Array<number>(n).fill(0), src = Math.floor(h / 2) * w + Math.floor(w / 2);
  const seen = new Set([src]), act = [src];
  while (act.length) {
    const k = r() < 0.65 ? act.length - 1 : int(r, 0, act.length - 1), i = act[k]!, x = i % w, y = Math.floor(i / w);
    const o = shuffle(r, ([[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]] as const).filter(([a, b]) => x + a >= 0 && x + a < w && y + b >= 0 && y + b < h && !seen.has((y + b) * w + x + a)));
    const p = o[0]; if (!p) { act.splice(k, 1); continue; } const j = (y + p[1]) * w + x + p[0]; solved[i]! |= p[2]; solved[j]! |= p[3]; seen.add(j); act.push(j);
  }
  const cells = solved.map(m => { let c = m; for (let t = int(r, 0, 3); t > 0; t--) c = rot(c); return c; });
  if (lit({ w, h, cells, solved, src }).size === n) cells[0] = rot(cells[0]!);
  return { w, h, cells, solved, src };
}
export function lit(L: Level): Set<number> {
  const out = new Set([L.src]), q = [L.src];
  while (q.length) { const i = q.pop()!, x = i % L.w, y = Math.floor(i / L.w); for (const [dx, dy, a, b] of [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]] as const) { const X = x + dx, Y = y + dy, j = Y * L.w + X; if (X < 0 || Y < 0 || X >= L.w || Y >= L.h || out.has(j)) continue; if (L.cells[i]! & a && L.cells[j]! & b) { out.add(j); q.push(j); } } }
  return out;
}
export const isBulb = (m: number) => m === 1 || m === 2 || m === 4 || m === 8;
