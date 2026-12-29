export interface Slab { x: number; z: number; w: number; d: number }
export interface DropResult { kind: 'perfect' | 'cut' | 'miss'; kept: Slab; cut?: Slab }
/** 움직이던 층을 멈췄을 때 남는 부분과 잘리는 부분을 계산한다. */
export function drop(base: Slab, top: Slab, axis: 'x' | 'z', tol = 0.1): DropResult {
  const s = axis === 'x' ? 'w' : 'd', off = top[axis] - base[axis];
  if (Math.abs(off) <= tol) return { kind: 'perfect', kept: { ...top, [axis]: base[axis] } };
  const left = top[s] - Math.abs(off);
  if (left <= 0.02) return { kind: 'miss', kept: top };
  const dir = Math.sign(off), kept = { ...top, [s]: left, [axis]: base[axis] + off / 2 };
  return { kind: 'cut', kept, cut: { ...top, [s]: Math.abs(off), [axis]: kept[axis] + dir * (left / 2 + Math.abs(off) / 2) } };
}
