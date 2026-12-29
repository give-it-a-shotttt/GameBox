import { describe, expect, it } from 'vitest';
import { seeded, shuffle } from '../src/core/rng';
import * as BG from '../src/games/block-garden/logic';
import * as DT from '../src/games/double-tile/logic';
import * as FX from '../src/games/fox-line/logic';
import * as JT from '../src/games/jewel-trio/logic';
import * as JW from '../src/games/jamo-word/logic';
import * as LP from '../src/games/light-path/logic';
import * as PS from '../src/games/paint-sort/logic';

const LEVELS = Array.from({ length: 40 }, (_, i) => i + 1);

describe('물감 정리', () => {
  it.each(LEVELS)('%i단계를 끝까지 풀 수 있다', lv => {
    let s = PS.level(lv); const path = PS.solve(s);
    expect(PS.done(s)).toBe(false); expect(path).not.toBeNull();
    for (const [a, b] of path!) { expect(PS.canPour(s[a]!, s[b]!)).toBe(true); s = PS.pour(s, a, b); }
    expect(PS.done(s)).toBe(true);
  });
  it('색마다 정확히 네 칸씩 들어 있다', () => { for (const lv of LEVELS) { const n = new Map<number, number>(); PS.level(lv).flat().forEach(c => n.set(c, (n.get(c) ?? 0) + 1)); expect([...n.values()].every(v => v === PS.CAP)).toBe(true); } });
  it('다른 색 위에는 붓지 못한다', () => { expect(PS.canPour([1], [2])).toBe(false); expect(PS.canPour([1], [])).toBe(true); expect(PS.canPour([1], [1, 1, 1, 1])).toBe(false); });
});

describe('불 켜는 길', () => {
  it.each(LEVELS)('%i단계는 정답대로 돌리면 모든 칸에 불이 들어온다', lv => {
    const L = LP.level(lv), used = L.solved.flatMap((m, i) => (m ? [i] : []));
    expect(LP.lit({ ...L, cells: L.solved }).size).toBe(used.length);
    L.cells.forEach((m, i) => { let r = m, ok = false; for (let k = 0; k < 4; k++) { ok ||= r === L.solved[i]; r = LP.rot(r); } expect(ok).toBe(true); });
    expect(LP.lit(L).size).toBeLessThan(used.length);
  });
});

describe('한 줄 여우', () => {
  it.each(LEVELS)('%i단계는 모든 칸을 한 번씩 지나는 길이 있다', lv => {
    const L = FX.level(lv); expect(new Set(L.path).size).toBe(L.path.length); expect(L.path.length).toBe(L.open.size);
    expect(L.path.every(c => L.open.has(c))).toBe(true);
    for (let i = 1; i < L.path.length; i++) expect(FX.isNext(L.path[i - 1]!, L.path[i]!, L.w)).toBe(true);
  });
});

describe('자모 맞추기', () => {
  it('모든 낱말이 자모 여섯 개이고 다시 합치면 같다', () => { expect(JW.WORDS.length).toBeGreaterThan(80); expect(new Set(JW.WORDS).size).toBe(JW.WORDS.length); for (const w of JW.WORDS) { expect(JW.split(w)).toHaveLength(6); expect(JW.join(JW.split(w))).toBe(w); } });
  it('같은 자모가 겹칠 때 개수만큼만 알려 준다', () => { expect(JW.judge([...'ㄱㄱㅏ'], [...'ㄱㅏㄴ'])).toEqual(['hit', 'miss', 'near']); });
});

describe('두 배 타일', () => {
  it('한 번에 한 번만 합쳐진다', () => { const r = DT.slide([1, 1, 1, 1, ...Array(12).fill(0)], 'left'); expect(r.grid.slice(0, 4)).toEqual([2, 2, 0, 0]); expect(r.gain).toBe(8); });
  it('합이 늘 유지된다', () => { const r = seeded(4), sum = (g: number[]) => g.reduce((s, v) => s + (v ? 2 ** v : 0), 0); let g: number[] = Array(16).fill(0); DT.add(g, r); for (let i = 0; i < 300 && !DT.stuck(g); i++) { const m = DT.slide(g, (['left', 'up', 'right', 'down'] as const)[Math.floor(r() * 4)]!); expect(sum(m.grid)).toBe(sum(g)); g = m.grid; if (m.changed) DT.add(g, r); } });
  it('움직일 곳이 없으면 끝난다', () => { expect(DT.stuck([1, 2, 1, 2, 2, 1, 2, 1, 1, 2, 1, 2, 2, 1, 2, 1])).toBe(true); });
});

describe('보석 세 알', () => {
  it('새 판에는 맞춰진 줄이 없고 둘 수 있는 수가 있다', () => { for (let s = 1; s < 60; s++) { const g = JT.fresh(seeded(s)); expect(g).toHaveLength(JT.W * JT.H); expect(JT.runs(g)).toHaveLength(0); const h = JT.hint(g)!; expect(JT.near(h[0], h[1])).toBe(true); expect(JT.runs(JT.swap(g, h[0], h[1])).length).toBeGreaterThan(0); } });
  it('목표 점수가 단계마다 커진다', () => { for (let i = 2; i < 20; i++) expect(JT.target(i)).toBeGreaterThan(JT.target(i - 1)); });
});

describe('블록 정원', () => {
  it('가득 찬 줄을 찾아 지운다', () => { let b: BG.Board = Array(64).fill(0); for (let x = 0; x < 8; x++) b[x] = 1; const f = BG.fullLines(b); expect(f.rows).toEqual([0]); expect(f.cols).toEqual([]); b = BG.clear(b, f.cells); expect(b.every(v => v === 0)).toBe(true); });
  it('새로 받은 블록 중 하나는 반드시 놓을 수 있다', () => { for (let s = 1; s < 150; s++) { const r = seeded(s), b = Array(64).fill(1) as number[]; for (const i of shuffle(r, [...b.keys()]).slice(0, 6 + (s % 40))) b[i] = 0; const d = BG.deal(b, r); expect(d).toHaveLength(3); expect(d.some(k => BG.spots(b, k).length > 0)).toBe(true); } });
});
