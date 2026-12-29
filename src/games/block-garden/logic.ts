import type { Rng } from '../../core/rng';
import { pick } from '../../core/rng';
export const N = 8;
export type Board = number[]; // 0 빈칸, 1~ 색
export type Shape = [number, number][];
const S = (rows: string): Shape => rows.split('/').flatMap((r, y) => [...r].flatMap((c, x) => (c === '#' ? [[x, y] as [number, number]] : [])));
export const SHAPES: Shape[] = ['#', '##', '#/#', '###', '#/#/#', '####', '#/#/#/#', '#####', '#/#/#/#/#', '##/##', '###/###', '##/##/##', '###/###/###', '##/#.', '##/.#', '#./##', '.#/##', '###/#..', '###/..#', '#../###', '..#/###', '##/#./#.', '##/.#/.#', '#./#./##', '.#/.#/##', '###/.#.', '.#./###', '#./##/#.', '.#/##/.#', '##./.##', '.##/##.', '#./##/.#', '.#/##/#.', '###/#../#..', '###/..#/..#', '#../#../###', '..#/..#/###'].map(S);
export const canPlace = (b: Board, s: Shape, x: number, y: number) => s.every(([dx, dy]) => { const a = x + dx, c = y + dy; return a >= 0 && c >= 0 && a < N && c < N && !b[c * N + a]; });
export function place(b: Board, s: Shape, x: number, y: number, color: number): Board { const n = b.slice(); for (const [dx, dy] of s) n[(y + dy) * N + x + dx] = color; return n; }
export function fullLines(b: Board): { rows: number[]; cols: number[]; cells: number[] } {
  const rows: number[] = [], cols: number[] = [], cells = new Set<number>();
  for (let i = 0; i < N; i++) {
    const r = Array.from({ length: N }, (_, k) => i * N + k), c = Array.from({ length: N }, (_, k) => k * N + i);
    if (r.every(k => b[k])) { rows.push(i); r.forEach(k => cells.add(k)); }
    if (c.every(k => b[k])) { cols.push(i); c.forEach(k => cells.add(k)); }
  }
  return { rows, cols, cells: [...cells] };
}
export const clear = (b: Board, cells: number[]) => { const n = b.slice(); cells.forEach(k => { n[k] = 0; }); return n; };
export function spots(b: Board, s: Shape): [number, number][] { const o: [number, number][] = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (canPlace(b, s, x, y)) o.push([x, y]); return o; }
/** 세 조각을 차례로 모두 놓을 수 있는 묶음을 우선으로 준다. */
export function deal(b: Board, r: Rng): Shape[] {
  let last: Shape[] = [];
  for (let t = 0; t < 40; t++) {
    last = [pick(r, SHAPES), pick(r, SHAPES), pick(r, SHAPES)];
    let cur = b, ok = true;
    for (const s of last) { const p = spots(cur, s); if (!p.length) { ok = false; break; } const [x, y] = pick(r, p); cur = place(cur, s, x, y, 1); cur = clear(cur, fullLines(cur).cells); }
    if (ok) return last;
  }
  // 판이 거의 찼으면 적어도 하나는 놓을 수 있게 한다.
  if (!last.some(s => spots(b, s).length)) { const fit = SHAPES.filter(s => spots(b, s).length); if (fit.length) last[0] = pick(r, fit); }
  return last;
}
