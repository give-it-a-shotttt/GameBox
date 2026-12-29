import { describe, expect, it } from 'vitest';
import { field, MAPS, PAR, parse, roll } from '../src/games/mini-golf/logic';
/** 여러 방향과 세기로 쳐 보며 가까워진 공 다섯 개에서 다시 친다 */
function strokes(m: string, max: number): number {
  const L = parse(m), F = field(L); let cur = [{ x: L.s[0], z: L.s[1] }];
  for (let k = 1; k <= max; k++) { const next: { x: number; z: number; d: number }[] = []; for (const c of cur) for (let a = 0; a < 48; a++) for (const p of [4, 6.5, 9, 12, 15.5]) { const b = roll(L, c.x, c.z, (a / 48) * Math.PI * 2, p); if (b.in) return k; next.push({ x: b.x, z: b.z, d: F(b.x, b.z) }); } cur = next.sort((a, b) => a.d - b.d).slice(0, 5); }
  return Infinity;
}
describe('꼬마 골프', () => { it.each(MAPS.map((m, i) => [i + 1, m] as const))('%i번 홀을 기준 타수 안에 넣을 수 있다', (n, m) => { expect(strokes(m, PAR[n - 1]!)).toBeLessThanOrEqual(PAR[n - 1]!); }); });
