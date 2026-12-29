import { seeded, shuffle } from '../../core/rng';
export const CAP = 4;
export type Tubes = number[][];
export const top = (t: number[]) => t[t.length - 1];
export const canPour = (a: number[], b: number[]) => a.length > 0 && b.length < CAP && (b.length === 0 || top(a) === top(b));
export function pour(s: Tubes, i: number, j: number): Tubes { const n = s.map(t => t.slice()), a = n[i]!, b = n[j]!, c = top(a); while (a.length && b.length < CAP && top(a) === c) b.push(a.pop()!); return n; }
export const done = (s: Tubes) => s.every(t => t.length === 0 || (t.length === CAP && t.every(c => c === t[0])));
export function solve(start: Tubes, limit = 60000): [number, number][] | null {
  const seen = new Set<string>(), path: [number, number][] = []; let n = 0;
  const key = (s: Tubes) => s.map(t => t.join(',')).sort().join('|');
  const go = (s: Tubes): boolean => {
    if (done(s)) return true; if (++n > limit) return false; const k = key(s); if (seen.has(k)) return false; seen.add(k);
    for (let i = 0; i < s.length; i++) {
      const a = s[i]!; if (!a.length || (a.length === CAP && a.every(c => c === a[0]))) continue; const mono = a.every(c => c === a[0]); let emptyTried = false;
      for (let j = 0; j < s.length; j++) {
        if (i === j || !canPour(a, s[j]!)) continue; if (!s[j]!.length) { if (mono || emptyTried) continue; emptyTried = true; }
        path.push([i, j]); if (go(pour(s, i, j))) return true; path.pop();
      }
    }
    return false;
  };
  return go(start) ? path.slice() : null;
}
export const colorsFor = (lv: number) => Math.min(10, 3 + Math.floor(lv / 3));
/** 단계 번호로 정해지는 배치. 풀리는 배치만 돌려준다. */
export function level(lv: number): Tubes {
  const n = colorsFor(lv);
  for (let t = 0; ; t++) {
    const r = seeded(lv * 7919 + t * 104729), a = shuffle(r, Array.from({ length: n * CAP }, (_, i) => i % n));
    const s: Tubes = Array.from({ length: n }, (_, i) => a.slice(i * CAP, i * CAP + CAP)); s.push([], []);
    if (!s.some(x => x.length === CAP && x.every(c => c === x[0])) && solve(s)) return s;
  }
}
