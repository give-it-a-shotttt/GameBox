/** 글자 하나가 한 칸(2m). # 바닥, S 출발, H 구멍, s 모래, x 벽, o 튕김, r 도는 막대, ^v<> 내리막 방향 */
export const MAPS: string[] = [
  '###/#H#/###/###/###/#S#/###',
  '####/#H##/####/##../##../##../#S##/####',
  '#####/#H###/#####/###../.####/..###/..#S#/..###',
  '#####/##H##/#####/#xxx#/#####/#####/##S##/#####',
  '#####/##H##/##s##/#sss#/#####/#####/##S##/#####',
  '######/#H####/######/....##/....##/######/#S####/######',
  '#####/##H##/#o#o#/#####/##o##/#####/#####/##S##/#####',
  '#####/##H##/#####/##r##/#####/#####/##S##/#####',
  '###..###/#H#..#S#/###..###/###..###/########/########/########',
  '#####/##H##/^^^^^/^^^^^/#####/x###x/#####/##S##/#####',
  '#####/##H##/vvvvv/vvvvv/#####/#x#x#/#####/##S##/#####',
  '#######/#H###x#/#####x#/xxxx#x#/#######/#xxxxxx/#######/#####S#/#######',
  '#####/##H##/#####/#r###/#####/###r#/#####/##S##/#####',
  '######/#H##s#/###ss#/#x####/######/####x#/##s###/###s##/###S##/######',
  '..####/..#H##/..####/..##../####../#o##../####../##..../##..../#S#.../###...',
  '#######/###H###/#xx#xx#/#######/#o###o#/###o###/#######/###S###/#######',
  '#######/#H#x###/###x###/###x###/###r###/###x###/###x###/###x#S#/#######',
  '#######/###H###/ss###ss/vvv#vvv/vvv#vvv/#######/x##r##x/#######/###S###/#######',
  '########/#H####o#/###..###/>>>..###/>>>..#r#/###..###/###..###/###..#S#/###..###',
  '#######/###H###/#s#r#s#/#xx#xx#/#######/#r###r#/###x###/##o#o##/#######/###S###/#######',
];
/** 풀이 프로그램이 찾은 타수에 여유를 준 기준 타수 */
export const PAR = [1, 2, 2, 2, 2, 2, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2, 3, 2, 3, 3];
export const T = 2, R = 0.26, HOLE = 0.42, MAXV = 17;
export interface Lv { w: number; h: number; c: string[]; s: [number, number]; hole: [number, number]; bumps: [number, number][]; rotors: [number, number][] }
export function parse(m: string): Lv { const c = m.split('/'), w = Math.max(...c.map(r => r.length)), L: Lv = { w, h: c.length, c, s: [0, 0], hole: [0, 0], bumps: [], rotors: [] }; c.forEach((r, y) => [...r].forEach((k, x) => { const p: [number, number] = [(x - (w - 1) / 2) * T, (y - (c.length - 1) / 2) * T]; if (k === 'S') L.s = p; if (k === 'H') L.hole = p; if (k === 'o') L.bumps.push(p); if (k === 'r') L.rotors.push(p); })); return L; }
export const cell = (L: Lv, x: number, z: number) => L.c[Math.round(z / T + (L.h - 1) / 2)]?.[Math.round(x / T + (L.w - 1) / 2)] ?? '.';
const solid = (k: string | undefined) => k === undefined || k === '.' || k === 'x';
export interface Ball { x: number; z: number; vx: number; vz: number; in: boolean; hit: number }
export const ROT = 1.5, ARM = 1.25;
/** 한 걸음(1/120초) 계산. hit은 이번에 부딪힌 세기 */
export function step(L: Lv, b: Ball, t: number, dt = 1 / 120) {
  b.hit = 0; if (b.in) return; const k = cell(L, b.x, b.z), g = 7.5; if (k === '^') b.vz -= g * dt; if (k === 'v') b.vz += g * dt; if (k === '<') b.vx -= g * dt; if (k === '>') b.vx += g * dt;
  const sp = Math.hypot(b.vx, b.vz), dx = L.hole[0] - b.x, dz = L.hole[1] - b.z, d = Math.hypot(dx, dz); if (d < HOLE && sp < 7.5) { b.in = true; b.x = L.hole[0]; b.z = L.hole[1]; b.vx = b.vz = 0; return; } if (d < 0.8 && sp < 5) { b.vx += (dx / d) * 9 * dt; b.vz += (dz / d) * 9 * dt; }
  if (sp > 0) { const f = Math.max(0, sp - (k === 's' ? 17 : 3.1 + sp * 0.28) * dt) / sp; b.vx *= f; b.vz *= f; } b.x += b.vx * dt; b.z += b.vz * dt;
  const cx = Math.round(b.x / T + (L.w - 1) / 2), cy = Math.round(b.z / T + (L.h - 1) / 2); for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) { if (!solid(L.c[j]?.[i])) continue; const X = (i - (L.w - 1) / 2) * T, Z = (j - (L.h - 1) / 2) * T, px = Math.max(X - T / 2, Math.min(X + T / 2, b.x)), pz = Math.max(Z - T / 2, Math.min(Z + T / 2, b.z)), ex = b.x - px, ez = b.z - pz, e = Math.hypot(ex, ez); if (e >= R || e === 0) continue; const nx = ex / e, nz = ez / e, v = b.vx * nx + b.vz * nz; b.x = px + nx * R; b.z = pz + nz * R; if (v < 0) { b.vx -= 1.78 * v * nx; b.vz -= 1.78 * v * nz; b.hit = Math.max(b.hit, -v); } }
  for (const [X, Z] of L.bumps) { const ex = b.x - X, ez = b.z - Z, e = Math.hypot(ex, ez) || 1; if (e < 0.55 + R) { const nx = ex / e, nz = ez / e, v = b.vx * nx + b.vz * nz; b.x = X + nx * (0.55 + R); b.z = Z + nz * (0.55 + R); if (v < 0) { const o = Math.max(5, -v * 1.05); b.vx += (o - v) * nx; b.vz += (o - v) * nz; b.hit = 9; } } }
  for (const [X, Z] of L.rotors) { const a = t * ROT, ux = Math.cos(a), uz = Math.sin(a), rx = b.x - X, rz = b.z - Z, q = Math.max(-ARM, Math.min(ARM, rx * ux + rz * uz)), ex = rx - ux * q, ez = rz - uz * q, e = Math.hypot(ex, ez) || 1, W = R + 0.16; if (e < W) { const nx = ex / e, nz = ez / e, sx = -uz * q * ROT, sz = ux * q * ROT, v = (b.vx - sx) * nx + (b.vz - sz) * nz; b.x += nx * (W - e); b.z += nz * (W - e); if (v < 0) { b.vx -= 1.7 * v * nx; b.vz -= 1.7 * v * nz; b.hit = Math.max(b.hit, -v); } } }
}
/** 멈추거나 들어갈 때까지 굴린다. */
export function roll(L: Lv, x: number, z: number, a: number, p: number, t0 = 0): Ball { const b: Ball = { x, z, vx: Math.cos(a) * p, vz: Math.sin(a) * p, in: false, hit: 0 }; for (let i = 0; i < 1100; i++) { step(L, b, t0 + i / 120); if (b.in || (i > 20 && Math.hypot(b.vx, b.vz) < 0.12 && !'^v<>'.includes(cell(L, b.x, b.z)))) break; } return b; }
/** 칸 단위로 구멍까지 남은 거리 */
export function field(L: Lv): (x: number, z: number) => number { const D = new Map<number, number>(), id = (i: number, j: number) => j * L.w + i, hx = Math.round(L.hole[0] / T + (L.w - 1) / 2), hy = Math.round(L.hole[1] / T + (L.h - 1) / 2), q = [[hx, hy]]; D.set(id(hx, hy), 0); while (q.length) { const [x, y] = q.shift()!; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x! + a!, Y = y! + b!; if (solid(L.c[Y]?.[X]) || D.has(id(X, Y))) continue; D.set(id(X, Y), D.get(id(x!, y!))! + 1); q.push([X, Y]); } } return (x, z) => (D.get(id(Math.round(x / T + (L.w - 1) / 2), Math.round(z / T + (L.h - 1) / 2))) ?? 99) * T + Math.min(2, Math.hypot(x - L.hole[0], z - L.hole[1])) * 0.3; }
export function bestShot(L: Lv, x: number, z: number, t0 = 0, dirs = 48): { a: number; p: number; b: Ball; d: number } { const F = field(L); let best: { a: number; p: number; b: Ball; d: number } | null = null; for (let i = 0; i < dirs; i++) for (const p of [4, 6.5, 9, 12, 15.5]) { const a = (i / dirs) * Math.PI * 2, b = roll(L, x, z, a, p, t0), d = b.in ? -1 : F(b.x, b.z); if (!best || d < best.d) best = { a, p, b, d }; if (b.in) return best; } return best!; }
