import type { Dir, GameMeta } from './types';

/** 모든 게임이 같은 순서로 쓰는 기본 키. 왼손은 QWER · ASDF · ZXCV 세 줄, 오른손은 방향키에 둔다. */
export const BASE: Record<Dir, string[]> = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  action: ['KeyZ', 'KeyF', 'Space'], action2: ['KeyX', 'KeyE', 'ShiftLeft'], action3: ['KeyC', 'KeyQ'], action4: ['KeyV', 'KeyR'], action5: ['ShiftLeft', 'ShiftRight'],
};
export const ROWS = [['KeyQ', 'KeyW', 'KeyE', 'KeyR'], ['KeyA', 'KeyS', 'KeyD', 'KeyF'], ['KeyZ', 'KeyX', 'KeyC', 'KeyV']];
/** 예전에 쓰던 오른손 키. 빈자리일 때만 조용히 함께 받는다. */
const EXTRA: Partial<Record<Dir, string[]>> = { action: ['KeyJ'], action2: ['KeyK', 'ShiftRight'], action3: ['KeyL'] };
export const LOCKED = ['KeyP', 'Escape', 'Tab', 'MetaLeft', 'MetaRight', 'ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'F5', 'F11', 'F12'];
export type Binds = Partial<Record<Dir, string[]>>;
export const SLOTS = 3;

export const dirsOf = (m: GameMeta) => Object.keys(m.ctl ?? {}) as Dir[];
export function defaults(m: GameMeta): Binds {
  const out: Binds = {}, raw = Object.keys(m.raw ?? {}); for (const d of dirsOf(m)) out[d] = (m.bind?.[d] ?? BASE[d]).filter(c => !raw.includes(c)); return out;
}
/** 저장된 키가 있으면 그것을, 없거나 망가졌으면 기본 키를 쓴다 */
export function merge(m: GameMeta, saved: unknown): Binds {
  const out = defaults(m); if (!saved || typeof saved !== 'object') return out;
  for (const d of dirsOf(m)) { const v = (saved as Binds)[d]; if (Array.isArray(v) && v.every(c => typeof c === 'string')) out[d] = v.slice(0, SLOTS); } return out;
}
/** 한 자리에 새 키를 넣는다. 다른 동작이 쓰던 키면 그쪽에서 뺀다. */
export function assign(b: Binds, d: Dir, slot: number, code: string): Binds {
  const out: Binds = {}; for (const k of Object.keys(b) as Dir[]) out[k] = b[k]!.filter((c, i) => c !== code || (k === d && i === slot)); const l = [...b[d]!]; l[Math.min(slot, l.length)] = code; out[d] = l.filter((c, i) => l.indexOf(c) === i); return out;
}
/** 키 코드 → 동작 */
export function keymap(m: GameMeta, b: Binds): Record<string, Dir> {
  const out: Record<string, Dir> = {}, raw = Object.keys(m.raw ?? {}); for (const d of dirsOf(m)) for (const c of b[d] ?? []) out[c] ??= d;
  for (const d of Object.keys(EXTRA) as Dir[]) if (m.ctl?.[d]) for (const c of EXTRA[d]!) if (!raw.includes(c)) out[c] ??= d;
  // 동작이 하나뿐인 게임은 왼손 어느 키를 눌러도 된다
  const acts = dirsOf(m).filter(d => d.startsWith('action')); if (acts.length === 1) for (const c of ['action', 'action2', 'action3', 'action4'].flatMap(d => BASE[d as Dir])) if (!raw.includes(c)) out[c] ??= acts[0]!;
  return out;
}
const NAME: Record<string, string> = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Shift', Enter: 'Enter', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', CapsLock: 'Caps', Backspace: '←지움' };
export const keyName = (c: string) => NAME[c] ?? c.replace(/^Key|^Digit/, '').replace('Numpad', '숫자판 ');
