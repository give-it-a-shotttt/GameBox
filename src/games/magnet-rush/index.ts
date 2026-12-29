import { TGame, THREE, threeGame } from '../../engine/three';
import { Models, sign, Streaks, tint } from '../../engine/models';
import { C } from '../../core/palette';
import { tip } from '../../core/tip';
import { clamp } from '../../core/rng';
import { colorAt, DRAG, gateSpeed, PULL, ringAt, START } from './logic';
import url from '../../assets/models/toys.glb?url';

let M: Models;
const RED = '#ff5a5f', BLUE = '#4d8dff', col = (p: number) => (p ? RED : BLUE);
const at = (s: number) => new THREE.Vector3(30 * Math.sin(s / 170) + 12 * Math.sin(s / 71), 16 * Math.sin(s / 131) + 6 * Math.sin(s / 53), -s * 0.93);
interface Ring { i: number; s: number; p: number; g: THREE.Group; seen: boolean; gate: boolean; hide: boolean; m: THREE.MeshStandardMaterial }

class Main extends TGame {
  s = 0; v = START; pol = 1; rings: Ring[] = []; next = 0; sled!: THREE.Group; pods: THREE.Object3D[] = []; podM!: THREE.MeshStandardMaterial; fast!: Streaks; rail: THREE.Object3D[] = []; railEnd = 0; flipAt = -9; combo = 0; best = 0; stars!: THREE.Points; glow!: THREE.PointLight; last = 0; warn = 0; tint_ = 0;
  build() {
    this.sky('#0d1230', '#4a2b6b', true, 90, 420); this.scene.add(new THREE.HemisphereLight('#8fb0ff', '#40305f', 1.5)); this.sun = new THREE.DirectionalLight('#ffd9b8', 1.6); this.sun.position.set(5, 9, 4); this.scene.add(this.sun); this.fov = 62; this.minHFov = 50; this.camera.far = 700;
    this.podM = new THREE.MeshStandardMaterial({ color: RED, emissive: RED, emissiveIntensity: 1.6 }); this.sled = new THREE.Group(); this.sled.add(M.get('sled')); for (const x of [-0.78, 0.78]) { const p = tint(M.get('pod'), /./, '#fff'); p.traverse(o => { if (o instanceof THREE.Mesh) o.material = this.podM; }); p.position.set(x, 0, 0); this.pods.push(p); this.sled.add(p); } this.scene.add(this.sled); this.glow = new THREE.PointLight(RED, 30, 16); this.sled.add(this.glow);
    const g = new THREE.BufferGeometry(), a = new Float32Array(1500); for (let i = 0; i < 500; i++) { const q = new THREE.Vector3().randomDirection().multiplyScalar(300 + Math.random() * 200); q.toArray(a, i * 3); } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); this.stars = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, fog: false })); this.scene.add(this.stars);
    this.scene.add(this.camera); this.fast = new Streaks(this.camera, 90, 8, 70); if (this.ctx.demo) { this.v = 46; }
    this.fill(); this.press(d => { if (d === 'action' || d === 'up' || d === 'action2') this.flip(); }); this.down(() => this.flip()); this.ctx.stat('sp', 'km/h', 0); this.ctx.stat('gt', '다음 문', gateSpeed(1));
  }
  override begin() { this.ctx.sfx.music('tense'); tip(this.ctx, 'a', '고리와 다른 색이면 끌려가요. 지나는 순간 바꿔요'); }
  fill() {
    while (this.next < 400 && ringAt(this.next) < this.s + 330) {
      const i = this.next++, s = ringAt(i), p = colorAt(i), gate = i > 0 && i % 16 === 0, hide = i > 48 && i % 5 === 3, g = new THREE.Group(), c = hide ? '#d8d8e8' : col(p), m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.5 }); const t = this.mesh(this.geo('ring', () => new THREE.TorusGeometry(3.4, 0.3, 10, 40)), m, g); t.castShadow = false;
      for (let k = 0; k < 4; k++) { const b = this.box(0.7, 1.1, 0.9, this.mat('#2b3157', { metalness: 0.4 }), g, 0.1); const a = (k * Math.PI) / 2 + Math.PI / 4; b.position.set(Math.cos(a) * 3.5, Math.sin(a) * 3.5, 0); b.rotation.z = a - Math.PI / 2; }
      const sym = sign(hide ? '?' : p ? 'N' : 'S', 'rgba(0,0,0,0)', '#ffffff', 1.5); sym.position.y = 4.9; g.add(sym);
      if (gate) { const w = new THREE.Group(); for (let k = 0; k < 14; k++) { const a = (k / 14) * 6.283, b = this.box(1.5, 2.4, 0.4, this.mat('#8f98b8', { metalness: 0.7, roughness: 0.35 }), w, 0.05); b.position.set(Math.cos(a) * 1.9, Math.sin(a) * 1.9, 0); b.rotation.z = a + Math.PI / 2; } w.position.z = -9; w.name = 'wall'; g.add(w); const q = sign(`${gateSpeed(i / 16)} km/h`, C.goldDeep, '#1d2340', 1.6); q.position.set(0, 7, -9); g.add(q); }
      const P = at(s); g.position.copy(P); g.lookAt(at(s - 1)); this.scene.add(g); this.rings.push({ i, s, p, g, seen: false, gate, hide, m });
    }
    while (this.railEnd < this.s + 330) { const a = at(this.railEnd), b = at(this.railEnd + 12), m = a.clone().add(b).multiplyScalar(0.5); for (const x of [-0.5, 0.5]) { const r = this.box(0.12, 0.12, 12.2, this.mat('#7f8bd0', { emissive: '#3c479a', emissiveIntensity: 0.9 })); r.castShadow = false; r.position.copy(m); r.lookAt(b); r.translateX(x); r.translateY(-0.75); r.userData.s = this.railEnd; this.rail.push(r); } if (this.railEnd % 36 === 0) { const h = 30 + Math.floor(Math.random() * 13) * 5, side = Math.random() < 0.5 ? -1 : 1, t = this.box(5 + Math.floor(Math.random() * 4) * 2, h, 6 + Math.floor(Math.random() * 3) * 2, this.mat(Math.random() < 0.5 ? '#2c2a5c' : '#3a2b63')); t.castShadow = false; t.position.copy(m).add(new THREE.Vector3(side * (17 + Math.random() * 34), -h * 0.32, 0)); t.userData.s = this.railEnd; this.rail.push(t); const win = this.box(0.6, h * 0.8, 0.6, this.mat(C.gold, { emissive: C.orange, emissiveIntensity: 1.2 })); win.castShadow = false; win.position.copy(t.position); win.position.x -= side * 6; win.userData.s = this.railEnd; this.rail.push(win); } this.railEnd += 12; }
  }
  flip() { this.pol ^= 1; this.podM.color.set(col(this.pol)); this.podM.emissive.set(col(this.pol)); this.glow.color.set(col(this.pol)); this.ctx.sfx.tone(this.pol ? 520 : 390, 0.07, 'square', 0.09); this.judge(this.t); this.flipAt = this.t; }
  /** 고리를 지난 시각과 바꾼 시각의 차이로 정확도를 매긴다 */
  judge(now: number) { const r = this.rings.find(q => q.s > this.s - 4) , b = this.rings.filter(q => q.seen).at(-1); let e = 9; if (r && !r.seen) e = (r.s - this.s) / this.v; if (b && this.last && now - this.last < e) e = now - this.last; if (e < 0.055 + 1.2 / this.v) { this.combo++; const p = Math.round(this.v * 0.4) + Math.min(30, this.combo) * 2; this.ctx.addScore(p); this.v += 0.5; this.ctx.sfx.pop(Math.min(12, this.combo)); this.float(this.sled.position.clone().add(new THREE.Vector3(0, 2, 0)), this.combo > 2 ? `완벽 ${this.combo}` : '완벽', C.goldSoft); this.burst(this.sled.position, col(this.pol), 8, 7); } else if (e > 0.25) return; else this.combo = 0; }
  bt = 0;
  override auto() { const r = this.rings.find(q => q.s > this.s), b = this.rings.filter(q => q.s <= this.s).at(-1); if (!r) return; const mid = b ? this.s - b.s < r.s - this.s : false, want = mid ? b!.p : r.p ^ 1; if (want !== this.pol) { this.bt += 1 / 60; if (this.bt > (mid ? 0.02 : 0.05)) { this.bt = 0; this.flip(); } } }
  override tick(dt: number) {
    const f = this.rings.find(q => q.s > this.s), b = this.rings.filter(q => q.s <= this.s).at(-1); let a = 0; const df = f ? f.s - this.s : 1e9, db = b ? this.s - b.s : 1e9; if (f && df < db) a = f.p !== this.pol ? PULL : -PULL; else if (b) a = b.p === this.pol ? PULL : -PULL * 0.8; this.tint_ = a;
    this.v += (a - DRAG * this.v * this.v) * dt; const o = this.s; this.s += this.v * dt;
    for (const r of this.rings) { if (r.hide && r.s - this.s < this.v * 0.9 + 12) { r.hide = false; r.m.color.set(col(r.p)); r.m.emissive.set(col(r.p)); this.ctx.sfx.tone(900, 0.05, 'sine', 0.1); }
      if (!r.seen && r.s <= this.s) { r.seen = true; this.last = this.t; const k = (this.s - r.s) / Math.max(0.01, this.s - o); void k; this.ctx.addScore(Math.round(this.v / 6)); this.ctx.sfx.whoosh(); const t = r.g.children[0]!; this.tween(0.4, q => t.scale.setScalar(1 + q * 0.5)); if (this.flipAt > 0 && this.t - this.flipAt < 0.05) this.judge(this.t); }
      if (r.gate && this.s >= r.s + 8.5) { r.gate = false; const need = gateSpeed(r.i / 16), kmh = this.v * 3.6, w = r.g.getObjectByName('wall')!; if (kmh >= need) { this.ctx.sfx.boom(); this.shake(1.1, 0.4); this.ctx.addScore(100 * (r.i / 16)); w.children.forEach((c, i) => { const p = c.position.clone(), z = -40 - Math.random() * 40; this.tween(1.1, q => { c.position.set(p.x * (1 + q * 5), p.y * (1 + q * 5), z * q); c.rotation.x = q * (i % 3 + 4); }); }); this.ctx.toast(`${r.i / 16}번째 문을 뚫었어요`); this.ctx.stat('gt', '다음 문', gateSpeed(r.i / 16 + 1)); this.best = r.i / 16; if (this.best >= 20) { this.ctx.sfx.engine(0, 0); this.ctx.sfx.win(); this.ctx.addScore(5000); this.end({ win: true, title: '스무 번째 문까지 뚫었어요', desc: `마지막 속도 ${Math.round(kmh)}km/h` }, 1.2); return; } } else { this.v = 0; this.ctx.sfx.hit(); this.ctx.sfx.bad(); this.shake(0.9, 0.4); this.burst(this.sled.position, '#c3cadb', 30, 9); this.end({ title: '문을 뚫지 못했어요', desc: `${need}km/h가 필요했는데 ${Math.round(kmh)}km/h였어요` }, 1); return; } } }
    if (this.v < 5) { this.end({ title: '자석에 붙잡혔어요', desc: '고리를 지나는 순간 색을 바꾸면 빨라져요' }, 0.8); return; }
    if (this.every(0.1)) this.ctx.stat('sp', 'km/h', Math.round(this.v * 3.6)); this.ctx.sfx.engine(50 + this.v * 4, 0.04);
    while (this.rings[0] && this.rings[0].s < this.s - 40) this.scene.remove(this.rings.shift()!.g); while (this.rail[0] && this.rail[0].userData.s < this.s - 40) this.scene.remove(this.rail.shift()!); this.fill();
  }
  override frame(dt: number) {
    const p = at(this.s), n = at(this.s + 2), k = clamp((this.v - 20) / 90, 0, 1), l = at(this.s + 18), bank = clamp((l.x - 2 * at(this.s + 9).x + p.x) * 0.16, -0.7, 0.7); this.sled.position.copy(p); this.sled.up.set(0, 1, 0); this.sled.lookAt(n); this.sled.rotateY(Math.PI); this.sled.rotateZ(-bank); this.pods.forEach((o, i) => { o.position.y = Math.sin(this.t * 9 + i * 3) * 0.05; });
    const c = at(this.s - 7.2 + k * 1.4); c.y += 2.6 - k * 0.7; this.camera.position.lerp(c, Math.min(1, dt * 14)); if (this.t < 0.1) this.camera.position.copy(c); this.camera.up.set(Math.sin(bank * 0.5), Math.cos(bank * 0.5), 0); this.camera.lookAt(at(this.s + 14)); this.camera.fov = Math.min(112, (this.camera.aspect < 1 ? 74 : 60) + k * 36); this.camera.updateProjectionMatrix(); this.fast.tick(dt, k, 40 + this.v * 2); this.stars.position.copy(p); this.glow.intensity = 26 + (this.tint_ > 0 ? 40 : 0);
  }
}
export default threeGame(Main, async () => { M ??= await Models.load(url); });
