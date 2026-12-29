import { describe, expect, it } from 'vitest';
import { LEVELS, CW, CH, move, parse, pilot, route, type Car } from '../src/games/blanket-hills/logic';

/** 실제 물리로 자동 운전해 끝까지 가 본다 */
function drive(n: number) {
  const L = parse(n), c: Car = { ...L.start, vx: 0, vz: 0 }, left = L.stars.slice(), hand = { x: c.x, z: c.z + 5 }; let t = 0, falls = 0;
  while (t < 90) { t += 1 / 60; const to = left.slice().sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0] ?? L.home, p = route(n, c, to); while (p.length > 1 && Math.hypot(p[0]!.x - c.x, p[0]!.z - c.z) < 0.8) p.shift(); const w = pilot(c, p.length > 1 ? p[0]! : to), dx = w.x - hand.x, dz = w.z - hand.z, d = Math.hypot(dx, dz), s = Math.min(d, 26 / 60); if (d) { hand.x += (dx / d) * s; hand.z += (dz / d) * s; } move(c, hand, 1, L, 1 / 60); if (L.holes.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 0.55)) { falls++; Object.assign(c, L.start, { vx: 0, vz: 0 }); } const k = left.findIndex(q => Math.hypot(q.x - c.x, q.z - c.z) < 0.95); if (k >= 0) left.splice(k, 1); if (!left.length && Math.hypot(L.home.x - c.x, L.home.z - c.z) < 1.15) return { t, falls }; }
  return { t: Infinity, falls };
}
describe('이불 산맥', () => {
  LEVELS.forEach((L, n) => it(`${n + 1}단계는 끝까지 갈 수 있다`, () => {
    expect(L.m.length).toBe(CH); L.m.forEach(r => expect(r.length).toBe(CW)); expect(L.m.join('').match(/S/g)).toHaveLength(1); expect(L.m.join('').match(/H/g)).toHaveLength(1); expect(parse(n).stars).toHaveLength(3);
    const r = drive(n); if (process.env.SHOW) console.log(n + 1, r.t.toFixed(1), '/', L.t, 'falls', r.falls); expect(r.t).toBeLessThan(90);
  }));
});
