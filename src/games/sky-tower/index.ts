import { TGame, threeGame, THREE } from '../../engine/three';
import { C, mix } from '../../core/palette';
import { drop, type Slab } from './logic';

const H = 0.7, STOPS = [C.blue, C.violet, C.coral, C.gold, C.mint, C.cyan];
const colorAt = (n: number) => { const k = n / 7, i = Math.floor(k); return mix(STOPS[i % 6]!, STOPS[(i + 1) % 6]!, k - i); };

class Main extends TGame {
  base: Slab = { x: 0, z: 0, w: 4, d: 4 }; cur!: Slab; top!: THREE.Mesh; n = 0; axis: 'x' | 'z' = 'x'; phase = 0; combo = 0;
  falling: { m: THREE.Mesh; v: number; r: number }[] = []; camY = 0; clouds: THREE.Group[] = []; aimOff = 0;
  build() {
    this.sky('#aac3ff', '#f6f2fe', false); this.lights(12); this.fov = 40; this.minHFov = 34;
    for (let i = 0; i < 6; i++) this.slab({ x: 0, z: 0, w: 4, d: 4 }, -i - 1, mix(C.blueDeep, C.blueDark, i / 6), i === 5 ? 20 : 1);
    this.slab(this.base, 0, colorAt(0));
    const cm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 10; i++) {
      const g = new THREE.Group(); for (let k = 0; k < 4; k++) { const b = this.ball(0.7 + (k % 3) * 0.35, cm, g, 12); b.position.set(k * 0.95 - 1.4, (k % 2) * 0.3, 0); b.castShadow = b.receiveShadow = false; }
      g.position.set((i % 2 ? 1 : -1) * (7 + (i * 37) % 6), i * 3.2 - 4, -8 - (i * 13) % 7); this.scene.add(g); this.clouds.push(g);
    }
    this.next(); this.down(() => this.place()); this.press(d => { if (d === 'action' || d === 'down') this.place(); });
  }
  override begin() { this.ctx.sfx.music('calm'); }
  slab(s: Slab, level: number, color: string, tall = 1) { const m = this.box(1, 1, 1, color); m.scale.set(s.w, H * tall, s.d); m.position.set(s.x, level * H - (tall - 1) * H / 2, s.z); return m; }
  next() {
    this.axis = this.n % 2 ? 'z' : 'x'; this.phase = this.n % 4 < 2 ? 0 : Math.PI; this.cur = { ...this.base };
    this.top = this.slab(this.cur, this.n + 1, colorAt(this.n + 1)); this.slide(0); this.aimOff = (Math.random() - 0.5) * 0.35 * (Math.random() < 0.5 ? 0 : 1);
  }
  slide(dt: number) { this.phase += dt * (1.5 + Math.min(1.7, this.n * 0.035)); this.cur[this.axis] = this.base[this.axis] + Math.cos(this.phase) * 5.4; this.top.position[this.axis] = this.cur[this.axis]; }
  place() {
    const r = drop(this.base, this.cur, this.axis), y = (this.n + 1) * H, col = colorAt(this.n + 1);
    if (r.kind === 'miss') { this.falling.push({ m: this.top, v: 0, r: 1.5 }); this.ctx.sfx.bad(); this.end({ title: '탑이 멈췄어요' }, 1); return; }
    if (r.kind === 'perfect') {
      this.combo++; this.ctx.sfx.pop(this.combo); const k = r.kept;
      if (this.combo >= 3) { k.w = Math.min(4, k.w + 0.25); k.d = Math.min(4, k.d + 0.25); }
      const ring = this.top.clone(); ring.material = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }); ring.scale.set(k.w, 0.06, k.d); ring.position.set(k.x, y - H / 2, k.z); this.scene.add(ring);
      this.tween(0.5, q => { ring.scale.set(k.w + q * 1.6, 0.06, k.d + q * 1.6); (ring.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - q); }, () => this.scene.remove(ring));
      this.float(new THREE.Vector3(k.x, y + 1, k.z), this.combo > 1 ? `완벽 ×${this.combo}` : '완벽');
    } else {
      this.combo = 0; this.ctx.sfx.hit(); const c = this.slab(r.cut!, this.n + 1, col); this.falling.push({ m: c, v: 0, r: r.cut![this.axis] > r.kept[this.axis] ? 1 : -1 }); this.shake(0.08, 0.1);
    }
    this.scene.remove(this.top); this.slab(r.kept, this.n + 1, col); this.base = r.kept; this.n++; this.ctx.setScore(this.n); this.next();
  }
  override auto() { const o = this.cur[this.axis] - this.base[this.axis]; if (Math.abs(o - this.aimOff) < 0.09) this.place(); }
  override tick(dt: number) { this.slide(dt); }
  override frame(dt: number) {
    for (const f of this.falling) { f.v += 18 * dt; f.m.position.y -= f.v * dt; f.m.rotation.z -= f.r * dt * 2; }
    this.falling = this.falling.filter(f => f.m.position.y > this.camY - 16 || (this.scene.remove(f.m), false));
    this.camY += (this.n * H - this.camY) * Math.min(1, dt * 4);
    this.camera.position.set(9, this.camY + 9.5, 9); this.camera.lookAt(0, this.camY - 0.6, 0); this.sunAt(0, this.camY, 0);
    this.clouds.forEach((c, i) => { c.position.x += dt * 0.15 * (i % 2 ? -1 : 1); if (c.position.y < this.camY - 12) c.position.y += 32; });
  }
}
export default threeGame(Main);
