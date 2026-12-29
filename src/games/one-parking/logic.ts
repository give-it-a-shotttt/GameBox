import { seeded, int } from '../../core/rng';
export interface Rect { x: number; z: number; h: number; w: number; l: number }
export interface Ob extends Rect { k: 'car' | 'wall' | 'cone'; c: number }
export interface Cart { x: number; z: number; span: number; sp: number; ph: number }
export interface Level { n: number; type: 'front' | 'side'; start: { x: number; z: number; h: number }; slot: Rect; obs: Ob[]; carts: Cart[]; hx: number; hz: number }
export const CAR = { w: 1.9, l: 4.1, base: 2.5, steer: 0.62 };
/** h가 0이면 -z를 본다. 앞 방향은 (-sin h, -cos h) */
export const corners = (r: Rect, pad = 0): [number, number][] => { const s = Math.sin(r.h), c = Math.cos(r.h), a = r.w / 2 + pad, b = r.l / 2 + pad; return ([[-a, -b], [a, -b], [a, b], [-a, b]] as const).map(([x, z]) => [r.x + x * c + z * s, r.z - x * s + z * c]); };
export function overlap(a: Rect, b: Rect): boolean {
  if (Math.hypot(a.x - b.x, a.z - b.z) > (Math.hypot(a.w, a.l) + Math.hypot(b.w, b.l)) / 2) return false; const A = corners(a), B = corners(b);
  for (const h of [a.h, a.h + Math.PI / 2, b.h, b.h + Math.PI / 2]) { const x = Math.sin(h), z = Math.cos(h); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [p, q] of A) { const d = p * x + q * z; a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const [p, q] of B) { const d = p * x + q * z; b0 = Math.min(b0, d); b1 = Math.max(b1, d); } if (a1 < b0 || b1 < a0) return false; }
  return true;
}
export const inside = (car: Rect, s: Rect) => corners(car).every(([x, z]) => { const dx = x - s.x, dz = z - s.z, c = Math.cos(s.h), q = Math.sin(s.h); return Math.abs(dx * c - dz * q) <= s.w / 2 && Math.abs(dx * q + dz * c) <= s.l / 2; });
export const carRect = (x: number, z: number, h: number): Rect => ({ x, z, h, w: CAR.w, l: CAR.l });
export const move = (p: { x: number; z: number; h: number }, d: number, st: number) => { const dh = -(d / CAR.base) * Math.tan(st * CAR.steer), m = p.h + dh / 2; return { x: p.x - Math.sin(m) * d, z: p.z - Math.cos(m) * d, h: p.h + dh }; };
export function level(n: number): Level {
  const r = seeded(n * 911 + 3), hard = Math.min(1, n / 24), side = n % 3 === 0, hx = 14, obs: Ob[] = [], col = () => int(r, 0, 5); const aisle = 5.4 - hard * 1.0, hz = aisle + 5.4; let slot: Rect;
  if (!side) { const sw = 3.25 - hard * 0.55, cnt = 7, t = n === 1 ? 4 : int(r, 2, cnt - 1); slot = { x: 0, z: 0, h: 0, w: sw, l: 5 }; for (let i = 0; i < cnt; i++) { const x = (i - (cnt - 1) / 2) * sw * 1.02, z = -aisle - 2.6; if (i === t) slot = { x, z, h: 0, w: sw, l: 5 }; else if (Math.abs(i - t) === 1 ? n > 1 : r() < 0.45 + hard * 0.5) obs.push({ k: 'car', c: col(), x: x + (r() - 0.5) * 0.15, z, h: r() < 0.5 ? 0 : Math.PI, w: 1.85, l: 4 }); } }
  else { const gap = 6.9 - hard * 0.9, t = r() < 0.5 ? -1 : 1, x0 = t * 2.5, z = -aisle - 1.4; slot = { x: x0, z, h: Math.PI / 2, w: 2.7, l: gap }; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const x = x0 + d * (gap / 2 + 2.15 + i * 4.8); if (Math.abs(x) < hx - 2) obs.push({ k: 'car', c: col(), x, z, h: Math.PI / 2, w: 1.85, l: 4 }); } obs.push({ k: 'wall', c: 0, x: 0, z: -aisle - 3.4, h: 0, w: hx * 2, l: 0.8 }); }
  if (n > 4) for (let i = 0; i < 8; i++) if (r() < 0.55 + hard * 0.4) obs.push({ k: 'car', c: col(), x: (i - 3.5) * 3.25, z: aisle + 2.6, h: r() < 0.5 ? 0 : Math.PI, w: 1.85, l: 4 });
  if (n > 7) { const x = slot.x + (r() < 0.5 ? -1 : 1) * (5.6 + r()), k = 1 + (n > 14 ? 1 : 0); for (let i = 0; i < k; i++) obs.push({ k: 'cone', c: 0, x: Math.max(-9, Math.min(11, x + i * 1.2)), z: (r() < 0.5 ? -1 : 1) * (aisle - 0.9), h: 0, w: 0.8, l: 0.8 }); }
  const carts: Cart[] = n > 9 && n % 2 === 0 ? [{ x: Math.max(-7, Math.min(9, slot.x - 5)), z: 0, span: aisle - 0.7, sp: 0.8 + hard * 0.5, ph: r() * 6 }] : []; const back = n > 12 && r() < 0.4; return { n, type: side ? 'side' : 'front', start: { x: -hx + 2.6, z: back ? 1 : 0.6, h: back ? Math.PI / 2 : -Math.PI / 2 }, slot, obs, carts, hx, hz };
}
export const hits = (L: Level, c: Rect) => L.obs.some(o => overlap(c, o)) || corners(c).some(([x, z]) => Math.abs(x) > L.hx || Math.abs(z) > L.hz);
/** 실제 차와 같은 식으로 움직여 주차까지 가는 길을 찾는다(테스트와 시연용). */
export function plan(L: Level, limit = 90000): { d: number; s: number }[] | null {
  interface Nd { x: number; z: number; h: number; g: number; f: number; p: Nd | null; d: number; s: number }
  const heap: Nd[] = [], push = (n: Nd) => { let i = heap.push(n) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p]!.f <= heap[i]!.f) break; [heap[p], heap[i]] = [heap[i]!, heap[p]!]; i = p; } }, pop = () => { const t = heap[0]!, l = heap.pop()!; if (heap.length) { heap[0] = l; let i = 0; for (;;) { const a = i * 2 + 1, b = a + 1; let m = i; if (a < heap.length && heap[a]!.f < heap[m]!.f) m = a; if (b < heap.length && heap[b]!.f < heap[m]!.f) m = b; if (m === i) break; [heap[m], heap[i]] = [heap[i]!, heap[m]!]; i = m; } } return t; };
  const T = Math.PI * 2, key = (n: { x: number; z: number; h: number }, d: number) => `${Math.round(n.x / 0.4)},${Math.round(n.z / 0.4)},${Math.round((((n.h % T) + T) % T) / (T / 48)) % 48},${d > 0}`, H = (x: number, z: number, h: number) => Math.hypot(x - L.slot.x, z - L.slot.z) + Math.abs(Math.sin(h - L.slot.h)) * 2.2, seen = new Set<string>(), STEP = 0.55;
  push({ ...L.start, g: 0, f: H(L.start.x, L.start.z, L.start.h), p: null, d: 1, s: 0 }); let cnt = 0;
  while (heap.length && cnt++ < limit) { const n = pop(), k = key(n, n.d); if (seen.has(k)) continue; seen.add(k); if (inside(carRect(n.x, n.z, n.h), L.slot)) { const out: { d: number; s: number }[] = []; for (let q: Nd = n; q.p; q = q.p) out.push({ d: q.d, s: q.s }); return out.reverse(); } for (const d of [1, -1]) for (const s of [0, -1, 1, -0.5, 0.5]) { const m = move(n, STEP * d, s); if (seen.has(key(m, d)) || hits(L, { ...carRect(m.x, m.z, m.h), w: CAR.w + 0.12, l: CAR.l + 0.12 })) continue; const g = n.g + STEP * (d < 0 ? 1.35 : 1) + (d !== n.d ? 1.6 : 0) + Math.abs(s - n.s) * 0.08; push({ ...m, g, f: g + H(m.x, m.z, m.h) * 1.25, p: n, d, s }); } }
  return null;
}
export const PLAN_STEP = 0.55;
