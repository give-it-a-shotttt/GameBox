/** 이불 산맥 규칙. 땅의 높이와 단계만 다룬다. */
export const CW = 11, CH = 8, CELL = 2, HW = (CW * CELL) / 2, HD = (CH * CELL) / 2;
export const HAND = 2.5, WIDE = 1.75, G = 15;
/** S 출발 · H 집 · * 별 · o 단추 구멍 · P 베개 · # 책 · C 고양이 발이 지나는 줄 · . 이불 */
export const LEVELS: { t: number; m: string[] }[] = [
  { t: 14, m: ['...........', '...........', '...........', 'S..*..*..*H', '...........', '...........', '...........', '...........'] },
  { t: 18, m: ['S..........', '...*.......', '...........', '......*....', '...........', '........*..', '...........', '..........H'] },
  { t: 20, m: ['..........H', '..*........', '....###....', 'S...###...*', '....###....', '...........', '......*....', '...........'] },
  { t: 20, m: ['S....o.....', '..*..o.....', '.....o...*.', '...........', '.....*.....', '.....o.....', '.....o.....', '.....o....H'] },
  { t: 22, m: ['S..#.......', '...#...*...', '...#.......', '.*.#...o...', '...#...o...', '...........', '....*......', '.......#..H'] },
  { t: 22, m: ['...........', '.*...P.....', '...........', 'S.......*.H', '...........', '.....P.....', '...........', '..*........'] },
  { t: 24, m: ['S.........*', '...........', 'oooo.oooooo', '...........', '..*........', 'oooooo.oooo', '...........', '.*........H'] },
  { t: 24, m: ['...........', '....C......', '..*...*....', 'S.........H', '...........', '........C..', '.....*.....', '...........'] },
  { t: 26, m: ['S..#..*....', '...#.......', '.*.#...#...', '.......#...', '.......#...', '...o...#..*', '...o...#...', '...o...#..H'] },
  { t: 26, m: ['..*........', '..P....P...', '...........', 'S...*....*H', '...........', '..P....P...', '...........', '...........'] },
  { t: 28, m: ['S....#....*', '.....#.....', '..o.....o..', '.....*.....', '..o.....o..', '.....#.....', '.....#.....', '*....#....H'] },
  { t: 28, m: ['*....C....*', '...........', '..o.....o..', 'S....P....H', '..o.....o..', '...........', '.....*.....', '........C..'] },
  { t: 30, m: ['S...o......', '..#...#.*..', 'o...o......', '..#...#..o.', '*...o......', '..#...#..o.', 'o.........*', '......#...H'] },
  { t: 32, m: ['S..#*......', '...#...C...', '...#..###..', '.......o...', '..o....o..*', '.......o...', '..C#...#...', '*..#...#..H'] },
  { t: 36, m: ['*..o...o..*', '...........', '.P...C...P.', '....###....', 'S...###...H', '....###....', '.P.......P.', '...o.*.o...'] },
];
export interface P2 { x: number; z: number }
export interface Level { t: number; start: P2; home: P2; stars: P2[]; holes: P2[]; pillows: P2[]; blocks: P2[]; cats: P2[] }
export const cellAt = (c: number, r: number): P2 => ({ x: (c + 0.5) * CELL - HW, z: (r + 0.5) * CELL - HD });
export function parse(n: number): Level {
  const L = LEVELS[n]!, o: Level = { t: L.t, start: cellAt(0, 0), home: cellAt(0, 0), stars: [], holes: [], pillows: [], blocks: [], cats: [] };
  L.m.forEach((row, r) => [...row].forEach((ch, c) => { const p = cellAt(c, r); if (ch === 'S') o.start = p; if (ch === 'H') o.home = p; if (ch === '*') o.stars.push(p); if (ch === 'o') o.holes.push(p); if (ch === 'P') o.pillows.push(p); if (ch === '#') o.blocks.push(p); if (ch === 'C') o.cats.push(p); }));
  return o;
}
/** 이불 주름. 아주 낮아서 차가 스스로 굴러가지는 않는다. */
const fold = (x: number, z: number) => 0.09 * Math.sin(x * 0.9 + z * 0.35) + 0.07 * Math.sin(z * 1.1 - x * 0.3);
const hump = (x: number, z: number, p: P2, h: number, s: number) => h * Math.exp(-((x - p.x) ** 2 + (z - p.z) ** 2) / (2 * s * s));
export function height(x: number, z: number, hand: P2, k: number, L: Level) {
  let y = fold(x, z) + hump(x, z, hand, HAND * k, WIDE); for (const p of L.pillows) y += hump(x, z, p, 1.7, 1.05); for (const p of L.holes) y -= hump(x, z, p, 1.1, 0.5); return y;
}
/** 기울기. 차는 이 반대쪽으로 구른다. */
export function slope(x: number, z: number, hand: P2, k: number, L: Level): P2 {
  const e = 0.05; return { x: (height(x + e, z, hand, k, L) - height(x - e, z, hand, k, L)) / (2 * e), z: (height(x, z + e, hand, k, L) - height(x, z - e, hand, k, L)) / (2 * e) };
}
/** 칸을 따라 가는 길. 구멍 · 책 · 베개를 피한다. */
export function route(n: number, a: P2, b: P2): P2[] {
  const m = LEVELS[n]!.m, id = (p: P2) => Math.max(0, Math.min(CH - 1, Math.floor((p.z + HD) / CELL))) * CW + Math.max(0, Math.min(CW - 1, Math.floor((p.x + HW) / CELL))), s = id(a), g = id(b), bad = (c: number, r: number) => c < 0 || r < 0 || c >= CW || r >= CH || '#oP'.includes(m[r]![c]!), prev = new Map<number, number>([[s, s]]), q = [s];
  while (q.length) { const u = q.shift()!; if (u === g) break; const c = u % CW, r = Math.floor(u / CW); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) { const v = (r + y) * CW + c + x; if (bad(c + x, r + y) || prev.has(v) || (x && y && (bad(c + x, r) || bad(c, r + y)))) continue; prev.set(v, u); q.push(v); } }
  if (!prev.has(g)) return []; const o: P2[] = []; for (let u = g; u !== s; u = prev.get(u)!) o.unshift(cellAt(u % CW, Math.floor(u / CW))); return o;
}
export interface Car { x: number; z: number; vx: number; vz: number }
/** 차 한 걸음. 벽과 책에 닿으면 튕긴다. 돌아오는 값은 부딪힌 세기다. */
export function move(c: Car, hand: P2, k: number, L: Level, dt: number) {
  const s = slope(c.x, c.z, hand, k, L), f = Math.exp(-0.75 * dt); c.vx = (c.vx - G * s.x * dt) * f; c.vz = (c.vz - G * s.z * dt) * f; const v = Math.hypot(c.vx, c.vz); if (v > 13) { c.vx *= 13 / v; c.vz *= 13 / v; } c.x += c.vx * dt; c.z += c.vz * dt; let hit = 0; const R = 0.5, bx = HW - R, bz = HD - R;
  if (Math.abs(c.x) > bx) { hit = Math.abs(c.vx); c.x = Math.sign(c.x) * bx; c.vx *= -0.5; } if (Math.abs(c.z) > bz) { hit = Math.max(hit, Math.abs(c.vz)); c.z = Math.sign(c.z) * bz; c.vz *= -0.5; }
  for (const b of L.blocks) { const px = Math.max(b.x - 1, Math.min(b.x + 1, c.x)), pz = Math.max(b.z - 1, Math.min(b.z + 1, c.z)), dx = c.x - px, dz = c.z - pz, d = Math.hypot(dx, dz); if (d < R && d > 0) { const nx = dx / d, nz = dz / d, q = c.vx * nx + c.vz * nz; c.x = px + nx * R; c.z = pz + nz * R; if (q < 0) { hit = Math.max(hit, -q); c.vx -= 1.5 * q * nx; c.vz -= 1.5 * q * nz; } } }
  return hit;
}
/** 자동 운전. 가려는 쪽의 반대편에 언덕을 둔다. */
export function pilot(c: Car, to: P2): P2 {
  const dx = to.x - c.x, dz = to.z - c.z, d = Math.hypot(dx, dz) || 1, sp = Math.min(4.2, 1.6 + d * 1.1), ex = (dx / d) * sp - c.vx, ez = (dz / d) * sp - c.vz, e = Math.hypot(ex, ez); if (e < 0.35) return { x: c.x - (ex / (e || 1)) * 5, z: c.z - (ez / (e || 1)) * 5 }; const q = 1.55 + Math.max(0, 1.6 - e) * 1.6; return { x: c.x - (ex / e) * q, z: c.z - (ez / e) * q };
}
