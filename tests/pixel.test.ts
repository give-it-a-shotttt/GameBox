import { describe, expect, it } from 'vitest';
import * as SH from '../src/games/soul-hunter/logic';
import * as FH from '../src/games/flame-hoops/logic';
import * as SQ from '../src/games/scrap-squad/data';
import * as PB from '../src/games/penguin-bombers/logic';

const rand = (seed: number) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
describe('혼불 사냥꾼', () => {
  const rate = (stage: number, skill: [number, number], perks = stage) => { const r = rand(7 + stage); let w = 0; for (let i = 0; i < 120; i++) w += +SH.autoFight(stage, Array.from({ length: perks }, () => SH.PERKS[Math.floor(r() * SH.PERKS.length)]!.id), r, skill).win; return w / 120; };
  it('거인이 열이고, 하나마다 부술 곳 셋과 공격이 있다', () => { expect(SH.BOSSES).toHaveLength(10); for (const b of SH.BOSSES) { expect(Object.keys(b.parts)).toHaveLength(3); expect(b.moves.length).toBeGreaterThan(1); } });
  it('첫 거인은 처음 하는 사람도 이기고, 마지막 거인은 어렵지만 이길 수 있다', () => { expect(rate(0, [0.12, 0.38])).toBeGreaterThan(0.95); const last = rate(9, [0.12, 0.38]); expect(last).toBeGreaterThan(0.2); expect(last).toBeLessThan(0.8); expect(rate(9, [0.3, 0.4])).toBeGreaterThan(0.85); });
  it('고리는 정확할수록 좋은 판정이 나온다', () => { expect(SH.judge(0)).toBe(2); expect(SH.judge(0.12)).toBe(1); expect(SH.judge(0.4)).toBe(0); expect(SH.judge(0.09, 1)).toBe(2); });
});
describe('불꽃 농구부', () => {
  it('상대는 뒤로 갈수록 세진다', () => { expect(FH.TEAMS).toHaveLength(5); for (let i = 1; i < 5; i++) expect(FH.TEAMS[i]!.ai).toBeGreaterThan(FH.TEAMS[i - 1]!.ai); });
  it('가깝고 비어 있고 제때 놓을수록 잘 들어간다', () => { const st = FH.HOME[0]!.st, hx = FH.hoopX(0), c = (d: number, open: number, t: number) => FH.shotChance(st, hx - d, FH.ZM, hx, open, t); expect(c(100, 60, 1)).toBeGreaterThan(c(260, 60, 1)); expect(c(100, 60, 1)).toBeGreaterThan(c(100, 8, 1)); expect(c(100, 60, 1)).toBeGreaterThan(c(100, 60, 0)); });
  it('공이 드러난 순간에 뺏어야 잘 뺏는다', () => { const [d, o] = [FH.HOME[0]!.st, FH.TEAMS[2]!.men[0]!.st]; expect(FH.stealChance(d, o, 20, true, false)).toBeGreaterThan(0.8); expect(FH.stealChance(d, o, 20, false, false)).toBeLessThan(0.45); expect(FH.stealChance(d, o, 60, true, false)).toBe(0); });
  it('덤비는 수비는 제치기 쉽고 자세를 낮춘 수비는 어렵다', () => { const [o, d] = [FH.HOME[0]!.st, FH.TEAMS[4]!.men[0]!.st], c = (l: boolean, g: boolean) => FH.crossChance(o, d, 0.9, l, g); expect(c(true, false)).toBeGreaterThan(c(false, false)); expect(c(false, false)).toBeGreaterThan(c(false, true)); });
  it('페이크는 거듭 쓰면 안 통한다', () => { expect(FH.fakeChance(0.5, 0)).toBeGreaterThan(FH.fakeChance(0.5, 1)); expect(FH.fakeChance(1, 1)).toBeGreaterThan(0); });
  it('비어 있을수록 완벽 구간이 넓다', () => { const st = FH.HOME[0]!.st, hx = FH.hoopX(0), w = (o: number) => FH.sweet(st, hx - 120, FH.ZM, hx, o); expect(w(80)).toBeGreaterThan(w(40)); expect(w(40)).toBeGreaterThan(w(10)); expect(FH.timing(FH.APEX + w(80) - 0.001, w(80))).toBe(1); });
  it('3점 선 밖만 3점이다', () => { const hx = FH.hoopX(0); expect(FH.isThree(hx - 230, FH.ZM, hx)).toBe(true); expect(FH.isThree(hx - 150, FH.ZM, hx)).toBe(false); expect(FH.timing(FH.APEX)).toBe(1); });
});
describe('고철 돌격대', () => {
  it('임무가 다섯이고 마지막 보스가 가장 튼튼하다', () => { expect(SQ.MISSIONS).toHaveLength(5); const hp = SQ.MISSIONS.map(m => m.bossHp); expect(Math.max(...hp)).toBe(hp[4]); expect(Math.min(...hp)).toBe(hp[0]); });
  it('구덩이는 뛰어넘을 수 있고, 높이 차이는 뛰어오를 수 있다', () => { for (const m of SQ.MISSIONS) { const g = m.level.ground; for (let i = 1; i < g.length; i++) { expect(g[i]![0] - g[i - 1]![1]).toBeLessThanOrEqual(90); expect(g[i]![2] - g[i - 1]![2]).toBeLessThanOrEqual(56); } } });
  it('땅에 놓인 것은 구덩이 위에 있지 않다', () => { const bad: string[] = []; for (const [i, m] of SQ.MISSIONS.entries()) for (const s of m.spawns) if (s.k !== 'd' && s.h === 0 && SQ.groundAt(m.level, s.x) === 999) bad.push(`${i + 1}:${s.x}${s.k}`); expect(bad).toEqual([]); });
});
describe('펭귄 폭탄단', () => {
  const all = Array.from({ length: PB.STAGES }, (_, i) => PB.stage(i));
  it('25판의 모든 발판에 뛰어서 갈 수 있다', () => { expect(all).toHaveLength(25); for (const [i, s] of all.entries()) { const R = PB.reach(s.map, ...s.starts[0]!), miss: string[] = []; for (let r = 0; r < PB.ROWS; r++) for (let c = 0; c < PB.COLS; c++) if (PB.stand(s.map, c, r) && !R.has(`${c},${r}`)) miss.push(`${i + 1}판 ${c},${r}`); expect(miss).toEqual([]); } });
  it('적은 벽 속에 있지 않고, 다섯째 판마다 우두머리가 있다', () => { for (const [i, s] of all.entries()) { expect(s.boss).toBe(i % 5 === 4); if (!s.boss) expect(s.foes.length).toBeGreaterThanOrEqual(3); for (const f of s.foes) expect(PB.solid(s.map, f.c, f.r)).toBe(false); expect(s.starts).toHaveLength(2); } });
  it('이어 터뜨릴수록 점수가 두 배가 된다', () => { expect([1, 2, 3, 4].map(PB.chainScore)).toEqual([100, 200, 400, 800]); });
});
