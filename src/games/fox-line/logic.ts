import { seeded, int, type Rng } from '../../core/rng';
export interface Level { w: number; h: number; path: number[]; open: Set<number> }
const adj = (i: number, w: number, h: number) => { const x = i % w, y = Math.floor(i / w), o: number[] = []; if (x) o.push(i - 1); if (x < w - 1) o.push(i + 1); if (y) o.push(i - w); if (y < h - 1) o.push(i + w); return o; };
export const isNext = (a: number, b: number, w: number) => (Math.abs(a - b) === 1 && Math.floor(a / w) === Math.floor(b / w)) || Math.abs(a - b) === w;
/** 모든 칸을 지나는 길을 뱀 모양에서 시작해 끝을 계속 바꿔 섞는다(backbite). 항상 정답이 있다. */
function wander(w: number, h: number, r: Rng): number[] {
  let p: number[] = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.push(y * w + (y % 2 ? w - 1 - x : x));
  for (let t = 0; t < w * h * 14; t++) { if (r() < 0.5) p.reverse(); const e = p[0]!, o = adj(e, w, h).filter(j => j !== p[1]), j = o[int(r, 0, o.length - 1)]!; const k = p.indexOf(j); p = [...p.slice(0, k).reverse(), ...p.slice(k)]; }
  return p;
}
export function level(lv: number): Level {
  const r = seeded(lv * 4241 + 5), w = Math.min(7, 3 + Math.floor((lv + 1) / 4)), h = Math.min(8, w + (lv % 3 ? 1 : 0)), full = wander(w, h, r);
  const cut = lv < 3 ? 0 : int(r, 1, Math.max(1, Math.floor(full.length * 0.22))), a = int(r, 0, cut), path = full.slice(a, full.length - (cut - a)); return { w, h, path, open: new Set(path) };
}
