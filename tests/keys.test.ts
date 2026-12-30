import { describe, expect, it } from 'vitest';
import { GAMES } from '../src/core/catalog';
import { assign, defaults, dirsOf, keymap, LOCKED, merge, ROWS, SLOTS } from '../src/core/keys';

const HAND = ROWS.flat(), bySlug = (s: string) => GAMES.find(g => g.slug === s)!;
/** 마우스가 있어야 재미있는 게임. 키보드 조작을 넣지 않는다 */
const MOUSE = ['jewel-trio', 'light-path', 'paint-sort', 'mushroom-guard', 'block-garden', 'veggie-slash', 'mini-golf'];

describe('키 배치', () => {
  for (const g of GAMES.filter(g => g.ctl)) {
    it(`${g.title}: 한 키가 두 가지 일을 하지 않는다`, () => { const b = defaults(g), all = Object.values(b).flat(); expect(new Set(all).size).toBe(all.length); for (const c of all) { expect(LOCKED).not.toContain(c); expect(g.raw?.[c]).toBeUndefined(); } });
    it(`${g.title}: 모든 동작을 왼손 세 줄이나 방향키로 할 수 있다`, () => { const b = defaults(g); for (const d of dirsOf(g)) { const l = b[d]!; expect(l.length).toBeGreaterThan(0); expect(l.length).toBeLessThanOrEqual(SLOTS); expect(l.some(c => HAND.includes(c) || c.startsWith('Arrow') || c.startsWith('Shift'))).toBe(true); } });
  }
  it('마우스 게임이 아니면 키 안내가 있다', () => { for (const g of GAMES) expect(!!(g.ctl || g.raw || g.keyNote), g.slug).toBe(!MOUSE.includes(g.slug)); });
  it('키를 옮기면 원래 자리에서는 빠진다', () => { const g = bySlug('flame-hoops'), b = assign(defaults(g), 'action', 0, 'KeyX'); expect(b.action).toContain('KeyX'); expect(b.action2).not.toContain('KeyX'); expect(keymap(g, b).KeyX).toBe('action'); });
  it('저장한 키가 상해도 기본 키로 돌아온다', () => { const g = bySlug('scrap-squad'); expect(merge(g, null)).toEqual(defaults(g)); expect(Object.keys(merge(g, { zzz: ['KeyZ'] } as never)).sort()).toEqual(Object.keys(defaults(g)).sort()); });
});
