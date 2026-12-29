import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CATEGORIES, CATEGORY_LABEL, GAMES } from '../src/core/catalog';
import { chosung, find } from '../src/home/search';
import * as CB from '../src/games/cloud-bakery/logic';
import * as MG from '../src/games/mushroom-guard/logic';
import { nextLevel, points } from '../src/games/star-merge/logic';
import { drop } from '../src/games/sky-tower/logic';

describe('게임 목록', () => {
  it('40개이고 주소와 이름이 겹치지 않는다', () => { expect(GAMES).toHaveLength(40); expect(new Set(GAMES.map(g => g.slug)).size).toBe(40); expect(new Set(GAMES.map(g => g.title)).size).toBe(40); });
  it('목록과 게임 폴더가 정확히 같다', () => { expect(fs.readdirSync('src/games').sort()).toEqual(GAMES.map(g => g.slug).sort()); });
  it.each(GAMES.map(g => [g.slug]))('%s의 썸네일, 미리보기, 공유 그림이 있다', s => { for (const f of [`thumbs/${s}.webp`, `previews/${s}.webp`, `og/${s}.jpg`]) expect(fs.statSync(`public/${f}`).size).toBeGreaterThan(1000); });
  it('모든 분류에 게임이 있다', () => { for (const c of CATEGORIES) if (c.id !== 'all' && c.id !== '3D' && c.id !== '도트') expect(GAMES.some(g => g.category === c.id)).toBe(true); });
});
describe('검색', () => {
  it('초성을 뽑는다', () => expect(chosung('구름 빵집')).toBe('ㄱㄹ ㅃㅈ'));
  it('모든 게임을 이름과 초성으로 찾는다', () => { for (const g of GAMES) { expect(find(GAMES, g.title, CATEGORY_LABEL)).toContain(g); expect(find(GAMES, chosung(g.title).replace(/ /g, ''), CATEGORY_LABEL)).toContain(g); } });
  it('없는 말은 빈 결과', () => expect(find(GAMES, '없는게임이름', CATEGORY_LABEL)).toHaveLength(0));
});
describe('버섯 방어선', () => {
  it('길이 이어지고 뒤로 갈수록 적의 체력 합이 커진다', () => { for (const m of MG.MAPS) expect(MG.cellsOf(m).size).toBeGreaterThan(10); const hp = (n: number) => MG.wave(n).reduce((s, e) => s + e.hp, 0); expect(hp(10)).toBeGreaterThan(hp(5)); expect(hp(20)).toBeGreaterThan(hp(10)); expect(hp(30)).toBeGreaterThan(hp(20)); });
});
describe('구름 빵집', () => {
  it('살수록 비싸지고 많이 살수록 더 번다', () => { CB.SHOP.forEach((_, i) => { expect(CB.cost(i, 5)).toBeGreaterThan(CB.cost(i, 4)); const a = CB.SHOP.map(() => 0), b = a.slice(); b[i] = 1; expect(CB.perSec(b, 0) + CB.perTap(b, 0)).toBeGreaterThan(CB.perSec(a, 0) + CB.perTap(a, 0)); }); });
  it('큰 수를 만, 억으로 읽는다', () => { expect(CB.won(9999)).toBe('9,999'); expect(CB.won(15000)).toBe('1.5만'); expect(CB.won(230_000_000)).toBe('2.3억'); });
});
describe('별 뭉치기 · 하늘 탑', () => {
  it('큰 별일수록 점수가 크고 작은 별만 나온다', () => { for (let i = 1; i < 11; i++) expect(points(i)).toBeGreaterThan(points(i - 1)); for (let r = 0; r < 1; r += 0.01) expect(nextLevel(r)).toBeLessThanOrEqual(4); });
  it('겹친 만큼만 남고, 벗어나면 끝난다', () => { const b = { x: 0, z: 0, w: 4, d: 4 }; expect(drop(b, { ...b, x: 0.05 }, 'x').kind).toBe('perfect'); const c = drop(b, { ...b, x: 1 }, 'x'); expect(c.kind).toBe('cut'); expect(c.kept.w).toBeCloseTo(3); expect(c.kept.w + c.cut!.w).toBeCloseTo(4); expect(drop(b, { ...b, z: 5 }, 'z').kind).toBe('miss'); });
});
