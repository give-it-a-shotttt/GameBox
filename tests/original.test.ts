import { describe, expect, it } from 'vitest';
import * as MR from '../src/games/magnet-rush/logic';
import * as MD from '../src/games/melt-dash/logic';
import * as RR from '../src/games/rewind-road/logic';
import * as CH from '../src/games/copy-hero/logic';
import * as TD from '../src/games/tilt-duel/logic';
import * as SB from '../src/games/sound-brawl/logic';

/** 고리마다 손이 늦는 시간(초)을 넣고 실제 힘으로 달려 본다 */
function run(late: number, gates: number) {
  let v = MR.START, s = 0, i = 0, need = 1; const dt = 1 / 240; let since = 9, pol = MR.colorAt(0) ^ 1;
  while (need <= gates) { since += dt; const next = MR.ringAt(i), prev = i ? MR.ringAt(i - 1) : -1e9, mid = next - s < s - prev; if (since > late) pol = mid ? MR.colorAt(i) ^ 1 : i ? MR.colorAt(i - 1) : MR.colorAt(0) ^ 1; const a = mid ? (pol !== MR.colorAt(i) ? MR.PULL : -MR.PULL) : pol === MR.colorAt(i - 1) ? MR.PULL : -MR.PULL * 0.8; v += (a - MR.DRAG * v * v) * dt; if (v < 5) return need - 1; s += v * dt; if (s >= next) { if (i && i % 16 === 0) { if (v * 3.6 < MR.gateSpeed(i / 16)) return need - 1; need++; } i++; since = 0; } }
  return gates;
}
describe('자석 질주', () => {
  it('제때 바꾸면 문 10개를 뚫고, 늦을수록 일찍 막힌다', () => { expect(run(0.02, 10)).toBe(10); expect(run(0.4, 10)).toBeLessThan(run(0.06, 10)); });
  it('문은 뒤로 갈수록 빨라야 한다', () => { for (let n = 2; n < 12; n++) expect(MR.gateSpeed(n)).toBeGreaterThanOrEqual(MR.gateSpeed(n - 1)); });
});
describe('녹기 전에', () => {
  const b = [{ x: 0, z: 0, w: 4, d: 4, h: 10 }];
  it('건물 뒤는 그늘, 해 쪽과 먼 곳은 햇볕이다', () => { const s = MD.sunDir(0, Math.PI / 4); expect(MD.shaded(-5, 0, s, b, [])).toBe(true); expect(MD.shaded(5, 0, s, b, [])).toBe(false); expect(MD.shaded(-14, 0, s, b, [])).toBe(false); });
  it('해가 높을수록 그늘이 짧다', () => { const len = (e: number) => { let n = 0; for (let x = -2.1; x > -60; x -= 0.1) if (MD.shaded(x, 0, MD.sunDir(0, (e * Math.PI) / 180), b, [])) n++; return n; }; expect(len(30)).toBeGreaterThan(len(45)); expect(len(45)).toBeGreaterThan(len(60)); });
});
describe('되감기 고속도로', () => {
  it('빈 차선은 늘 시간 안에 닿는 거리에 있다', () => { let l = 2, s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 4000; i++) { const p = (i % 100) / 100, n = RR.nextLane(r, l, p), t = RR.spacing(p) / RR.speedAt(p); expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThan(4); expect(Math.abs(RR.laneX(n) - RR.laneX(l)) / 15).toBeLessThan(t); l = n; } });
  it('파편은 차가 되기 전에 도착하지 않는다', () => { for (let p = 0; p <= 1; p += 0.05) expect(RR.warnTime(p)).toBeGreaterThan(1.05 + 0.35); });
});
describe('복붙 용사', () => {
  it('하트가 가장 비싸고 탄이 가장 싸다', () => { const v = Object.values(CH.COST); expect(Math.max(...v)).toBe(CH.COST.heart); expect(Math.min(...v)).toBe(CH.COST.bullet); });
  it('첫 적은 반드시 복사할 탄을 쏘고, 5번째와 10번째에 대장이 나온다', () => { expect(CH.waves(0)[0]).toEqual(['ad']); expect(CH.waves(4).flat()).toContain('update'); expect(CH.waves(9).flat()).toContain('blue'); expect(CH.FOLDERS).toHaveLength(10); });
});
describe('기우뚱 대결', () => {
  it('무거운 쪽으로 기울고, 비면 돌아온다', () => { let th = 0, om = 0; for (let i = 0; i < 240; i++) ({ th, om } = TD.swing(th, om, 1, 1 / 60)); expect(th).toBeGreaterThan(0.2); for (let i = 0; i < 600; i++) ({ th, om } = TD.swing(th, om, 0, 1 / 60)); expect(Math.abs(th)).toBeLessThan(0.03); });
  it('무거울수록 잘 미끄러지고 높이 뜬다', () => { expect(TD.slide(0.3, 2)).toBeGreaterThan(TD.slide(0.3, 1)); expect(TD.slide(0.03, 3)).toBe(0); expect(TD.launch(1, 0.8, 2)).toBeGreaterThan(TD.launch(1, 0.8, 1)); });
  it('상대는 뒤로 갈수록 빈틈이 줄어든다', () => { expect(TD.RIVALS).toHaveLength(8); for (let i = 1; i < 8; i++) { expect(TD.RIVALS[i]!.tell).toBeLessThanOrEqual(TD.RIVALS[i - 1]!.tell + 0.05); expect(TD.RIVALS[i]!.sk).toBeGreaterThan(TD.RIVALS[i - 1]!.sk); } });
});
describe('만화 속 쾅', () => {
  it('글자는 커질수록 따로 던질 때보다 세다', () => { for (const c of ['퍽', '쿵', '탕', '쾅'] as const) for (let l = 2; l <= SB.MAX_LV; l++) { expect(SB.damage(c, l)).toBeGreaterThan(SB.damage(c, 1) * l); expect(SB.WORD[c][l - 1]!.length).toBeGreaterThanOrEqual(SB.WORD[c][l - 2]!.length); } });
  it('12화이고 4, 8, 12화에 대장이 나온다', () => { expect(SB.EPISODES).toHaveLength(12); SB.EPISODES.forEach((e, i) => expect(e.waves.flat().some(k => SB.BOSS.has(k))).toBe(i % 4 === 3)); });
});
