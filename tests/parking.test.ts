import { describe, expect, it } from 'vitest';
import * as P from '../src/games/one-parking/logic';
describe('한 칸 주차', () => {
  it.each(Array.from({ length: 30 }, (_, i) => i + 1))('%i단계에 부딪히지 않고 주차할 수 있다', n => {
    const L = P.level(n), path = P.plan(L); expect(path).not.toBeNull(); let p = { ...L.start };
    for (const s of path!) { p = P.move(p, s.d * P.PLAN_STEP, s.s); expect(P.hits(L, P.carRect(p.x, p.z, p.h))).toBe(false); }
    expect(P.inside(P.carRect(p.x, p.z, p.h), L.slot)).toBe(true);
  });
});
