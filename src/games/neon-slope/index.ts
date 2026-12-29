import { TGame, threeGame, THREE } from '../../engine/three';
import { C } from '../../core/palette';
import { clamp } from '../../core/rng';

const SL = 0.3, R = 0.55;
type Seg = { z0: number; z1: number; x: number; w: number; y: number; g: THREE.Group; obs: { x: number; z: number; m: THREE.Object3D; w: number; mv: number }[]; gems: THREE.Mesh[] };
const NEON = [C.cyan, C.violet, C.coral, C.gold, C.green];
class Main extends TGame {
  segs: Seg[] = []; b!: THREE.Mesh; x = 0; y = R; z = 0; vy = 0; vx = 0; sp = 15; tx = 0; ground = true; cx = 0; cyy = 0; bonus = 0; held = false; towers: THREE.Mesh[] = []; basic = new Map<string, THREE.MeshBasicMaterial>();
  build() {
    this.sky('#161e38', '#4b2a86', true, 45, 130); this.lights(16, 1.6, 1.1); this.fov = 62; this.minHFov = 48;
    for (let i = 0; i < 26; i++) { const h = 10 + (i * 37) % 30, m = this.box(4, h, 4, '#2a2340'); m.castShadow = false; m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: NEON[i % 5]!, transparent: true, opacity: 0.55 }))); m.userData.p = [(i % 2 ? 1 : -1) * (15 + (i * 53) % 22), i * 7]; this.towers.push(m); }
    this.b = this.mesh(new THREE.IcosahedronGeometry(R, 1), new THREE.MeshStandardMaterial({ color: C.goldSoft, emissive: C.coral, emissiveIntensity: 0.55, flatShading: true, roughness: 0.4 }));
    this.add_(6, -44, 0, 7, 0); while (this.last.z1 > -170) this.gen();
    const m = (x: number) => { this.tx = x; this.held = true; }; this.down(x => m(x)); this.move((x, _y, h) => { if (h || matchMedia('(pointer:fine)').matches) m(x); });
  }
  override begin() { this.ctx.sfx.music('tense'); }
  get last() { return this.segs[this.segs.length - 1]!; }
  neon(c: string) { let m = this.basic.get(c); if (!m) { m = new THREE.MeshBasicMaterial({ color: c }); this.basic.set(c, m); } return m; }
  yAt(s: Seg, z: number) { return s.y - (s.z0 - z) * SL; }
  add_(z0: number, z1: number, x: number, w: number, y: number) {
    const L = z0 - z1, g = new THREE.Group(), len = L * Math.hypot(1, SL), c = NEON[Math.floor(-z0 / 220 + 100) % 5]!; g.position.set(x, y - (L / 2) * SL, (z0 + z1) / 2); g.rotation.x = -Math.atan(SL); const f = this.box(w, 0.5, len, '#3d3570', g); f.position.y = -0.27; f.castShadow = false;
    for (const d of [-1, 1]) { const e = this.box(0.14, 0.2, len, this.neon(c), g); e.position.set(d * w / 2, 0.02, 0); e.castShadow = false; } for (let k = -len / 2 + 2; k < len / 2; k += 4) { const e = this.box(w, 0.02, 0.07, this.neon('#7a68c8'), g); e.position.set(0, 0.01, k); e.castShadow = false; } this.scene.add(g); const s: Seg = { z0, z1, x, w, y, g, obs: [], gems: [] }; this.segs.push(s); return s;
  }
  gen() {
    const p = this.last, d = -p.z1, v = Math.min(34, 15 + d * 0.012), hard = clamp(d / 1400, 0, 1), gap = 2 + Math.random() * (2 + hard * 5), L = 16 + Math.random() * 18, w = 6.6 - hard * 2.8 + Math.random(), z0 = p.z1 - gap, nx = clamp(p.x + (Math.random() - 0.5) * (4 + hard * 6), -9, 9), y = this.yAt(p, p.z1) - gap * SL - 0.5 * 26 * (gap / v) ** 2 - 0.35, s = this.add_(z0, z0 - L, nx, w, y);
    const n = Math.floor(L / (11 - hard * 4)); for (let i = 0; i < n; i++) { const z = z0 - 7 - i * (11 - hard * 4); if (z < s.z1 + 3) break; if (Math.random() < 0.55 + hard * 0.35) { const ow = 1.3 + Math.random() * (w * 0.34), o = this.box(ow, 1.5, 1, this.mat(C.red, { emissive: C.redDeep, emissiveIntensity: 0.7 }), undefined, 0.12), ox = nx + (Math.random() - 0.5) * (w - ow); o.position.set(ox, this.yAt(s, z) + 0.72, z); o.rotation.x = -Math.atan(SL); s.obs.push({ x: ox, z, m: o, w: ow, mv: d > 350 && Math.random() < 0.3 ? 1.5 + Math.random() : 0 }); } else { const gm = this.mesh(this.geo('oct', () => new THREE.OctahedronGeometry(0.5)), this.mat(C.gold, { emissive: C.gold, emissiveIntensity: 0.6 })); gm.position.set(nx + (Math.random() - 0.5) * (w - 1.5), this.yAt(s, z) + 0.9, z); s.gems.push(gm); } }
  }
  die(t: string) { this.burst(this.b.position, C.gold, 24, 9); this.b.visible = false; this.ctx.sfx.boom(); this.shake(0.7, 0.3); this.end({ title: t }, 0.9); }
  override tick(dt: number) {
    const inp = this.ctx.input, ax = (inp.held('right') ? 1 : 0) - (inp.held('left') ? 1 : 0); this.sp = Math.min(36, 15 + -this.z * 0.012); const want = this.ctx.demo ? clamp((this.goal - this.x) * 7, -14, 14) : ax ? ax * 11 : this.held ? clamp(this.tx * 1.25, -1, 1) * 13 : 0; if (ax) this.held = false; this.vx += (want - this.vx) * Math.min(1, dt * 9); this.x += this.vx * dt; this.z -= this.sp * dt; this.vy -= 26 * dt; this.y += this.vy * dt; const was = this.ground; this.ground = false;
    for (const s of this.segs) { if (this.z > s.z0 + 0.2 || this.z < s.z1 - 0.2 || Math.abs(this.x - s.x) > s.w / 2 + 0.25) continue; const f = this.yAt(s, this.z) + R; if (this.y <= f + 0.02 && this.y > f - 1.3) { this.y = f; if (!was && this.vy < -11) { this.ctx.sfx.hit(); this.shake(0.12, 0.1); } this.vy = -SL * this.sp; this.ground = true; } }
    for (const s of this.segs) { for (const o of s.obs) { if (o.mv) { o.m.position.x = o.x + Math.sin(this.t * o.mv) * Math.max(0, (s.w - o.w) / 2 - Math.abs(o.x - s.x)); } if (Math.abs(o.m.position.z - this.z) < 0.5 + R * 0.8 && Math.abs(o.m.position.x - this.x) < o.w / 2 + R * 0.75 && this.y < o.m.position.y + 1.1) { this.die('장애물에 부딪혔어요'); return; } } for (const g of s.gems) { if (!g.visible) continue; g.rotation.y += dt * 3; if (Math.abs(g.position.z - this.z) < 1 && Math.abs(g.position.x - this.x) < 1.1 && Math.abs(g.position.y - this.y) < 1.4) { g.visible = false; this.bonus += 10; this.ctx.sfx.coin(); this.burst(g.position, C.gold, 8, 5); this.float(g.position, '+10m', C.goldSoft); } } }
    this.b.position.set(this.x, this.y, this.z); this.b.rotation.x -= (this.sp / R) * dt; this.b.rotation.z -= (this.vx / R) * dt; this.ctx.setScore(Math.floor(-this.z / 2) + this.bonus); if (this.every(8) && this.t > 1) this.ctx.sfx.pop(5);
    while (this.last.z1 > this.z - 150) this.gen(); while (this.segs[0]!.z1 > this.z + 14) { const s = this.segs.shift()!; this.scene.remove(s.g); s.obs.forEach(o => this.scene.remove(o.m)); s.gems.forEach(o => this.scene.remove(o)); }
    const cur = this.segs.find(s => this.z <= s.z0 + 8 && this.z >= s.z1) ?? this.segs[0]!; if (this.y < this.yAt(cur, clamp(this.z, cur.z1, cur.z0)) - 7) this.die('비탈 아래로 떨어졌어요');
  }
  override frame(dt: number) { const k = Math.min(1, dt * 7); this.cx += (this.x * 0.75 - this.cx) * k; this.cyy += (this.y - this.cyy) * (this.live ? Math.min(1, dt * 14) : 0.02); this.camera.position.set(this.cx, this.cyy + 5.2, this.z + 9.5); this.camera.lookAt(this.cx, this.cyy - 2, this.z - 9); this.sunAt(this.x, this.y, this.z - 6); this.towers.forEach(t => { const [x, o] = t.userData.p as number[]; const zz = this.z + 12 - THREE.MathUtils.euclideanModulo(o! + this.z, 182); t.position.set(x!, zz * SL - 14, zz); }); }
  goal = 0;
  override auto() { const look = this.z - this.sp * 0.42; let s = this.segs.find(k => look <= k.z0 + 1 && look >= k.z1) ?? this.segs.find(k => k.z0 < this.z)!; if (!s) s = this.last; let g = clamp(this.x, s.x - s.w / 2 + 1, s.x + s.w / 2 - 1); const o = s.obs.find(k => k.z < this.z + 1 && k.z > this.z - this.sp * 0.9); if (o) { const ox = o.m.position.x, l = ox - o.w / 2 - 1.1, r = ox + o.w / 2 + 1.1; if (this.x > l && this.x < r) g = (r < s.x + s.w / 2 - 0.4 && Math.abs(r - this.x) < Math.abs(l - this.x)) || l < s.x - s.w / 2 + 0.4 ? r : l; } this.goal = g; }
}
export default threeGame(Main);
