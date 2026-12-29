import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Dir, GameCtx, GameFactory, OverInfo } from '../core/types';

export { THREE };
const STEP = 1 / 60;

/** 3D 게임 바탕. 재시작하면 새 인스턴스를 만들고 렌더러만 다시 쓴다. */
export abstract class TGame {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
  /** 세로 화면에서도 최소한 이만큼은 가로로 보인다(도). */
  fov = 50; minHFov = 42;
  live = false; t = 0;
  sun!: THREE.DirectionalLight;
  private acc = 0; private geos = new Map<string, THREE.BufferGeometry>(); private mats = new Map<string, THREE.Material>();
  offs: (() => void)[] = []; private parts: { m: THREE.Mesh; v: THREE.Vector3; life: number }[] = [];
  private shakeT = 0; private shakeP = 0; private tweens: { t: number; d: number; f: (k: number) => void; done?: () => void }[] = [];
  private timers: { t: number; f: () => void }[] = [];

  constructor(public ctx: GameCtx, public renderer: THREE.WebGLRenderer) {}
  abstract build(): void;
  begin(): void {}
  tick(_dt: number): void {}
  /** 멈춰 있을 때도 매 프레임 불린다(카메라 따라가기 등). */
  frame(_dt: number): void {}
  auto(): void {}
  onFit(_aspect: number): void {}

  init() { this.build(); this.fit(); }
  fit() {
    const c = this.renderer.domElement, a = c.clientWidth / Math.max(1, c.clientHeight) || 1;
    const need = 2 * Math.atan(Math.tan((this.minHFov * Math.PI) / 360) / a) * 180 / Math.PI;
    this.camera.aspect = a; this.camera.fov = Math.min(100, Math.max(this.fov, need)); this.onFit(a); this.camera.updateProjectionMatrix();
  }
  step(dt: number) {
    if (this.live) {
      this.acc += Math.min(dt, 0.1);
      while (this.acc >= STEP && this.live) { this.acc -= STEP; this.t += STEP; if (this.ctx.demo) this.auto(); this.tick(STEP); }
    }
    for (const x of [...this.timers]) { x.t -= dt; if (x.t <= 0) { this.timers.splice(this.timers.indexOf(x), 1); x.f(); } }
    for (const w of [...this.tweens]) {
      w.t += dt; const k = Math.min(1, w.t / w.d); w.f(1 - (1 - k) ** 3);
      if (k >= 1) { this.tweens.splice(this.tweens.indexOf(w), 1); w.done?.(); }
    }
    for (const p of [...this.parts]) {
      p.life -= dt; p.v.y -= 14 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += 6 * dt; p.m.rotation.y += 4 * dt; p.m.scale.setScalar(Math.max(0.01, p.life * 1.6));
      if (p.life <= 0) { this.scene.remove(p.m); this.parts.splice(this.parts.indexOf(p), 1); }
    }
    this.frame(dt);
    const cam = this.camera, ox = cam.position.x, oy = cam.position.y;
    if (this.shakeT > 0) { this.shakeT -= dt; cam.position.x += (Math.random() - 0.5) * this.shakeP; cam.position.y += (Math.random() - 0.5) * this.shakeP; }
    this.renderer.render(this.scene, cam);
    cam.position.x = ox; cam.position.y = oy;
  }
  every(s: number) { return Math.floor(this.t / s) !== Math.floor((this.t - STEP) / s); }
  end(info: OverInfo = {}, delay = 0.8) { if (!this.live) return; this.live = false; this.after(delay, () => this.ctx.over(info)); }
  after(t: number, f: () => void) { this.timers.push({ t, f }); }
  tween(d: number, f: (k: number) => void, done?: () => void) { this.tweens.push({ t: 0, d, f, done }); }

  // ── 만들기 도구 ──
  geo<T extends THREE.BufferGeometry>(key: string, make: () => T): T { let g = this.geos.get(key); if (!g) { g = make(); this.geos.set(key, g); } return g as T; }
  mat(color: string, o: THREE.MeshStandardMaterialParameters = {}) {
    const k = color + JSON.stringify(o); let m = this.mats.get(k);
    if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o }); this.mats.set(k, m); }
    return m as THREE.MeshStandardMaterial;
  }
  private add(g: THREE.BufferGeometry, color: string | THREE.Material, parent?: THREE.Object3D) {
    const m = new THREE.Mesh(g, typeof color === 'string' ? this.mat(color) : color); m.castShadow = m.receiveShadow = true; (parent ?? this.scene).add(m); return m;
  }
  box(w: number, h: number, d: number, color: string | THREE.Material, parent?: THREE.Object3D, r = 0) {
    const g = r ? this.geo(`rb${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, r)) : this.geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
    return this.add(g, color, parent);
  }
  cyl(r1: number, r2: number, h: number, color: string | THREE.Material, parent?: THREE.Object3D, seg = 24) { return this.add(this.geo(`c${r1},${r2},${h},${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg)), color, parent); }
  ball(r: number, color: string | THREE.Material, parent?: THREE.Object3D, seg = 24) { return this.add(this.geo(`s${r},${seg}`, () => new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7))), color, parent); }
  cone(r: number, h: number, color: string | THREE.Material, parent?: THREE.Object3D, seg = 16) { return this.add(this.geo(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)), color, parent); }
  mesh(g: THREE.BufferGeometry, color: string | THREE.Material, parent?: THREE.Object3D) { this.geos.set(g.uuid, g); return this.add(g, color, parent); }

  sky(top: string, bottom: string, fog = true, near = 40, far = 120) {
    const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d')!, l = g.createLinearGradient(0, 0, 0, 256);
    l.addColorStop(0, top); l.addColorStop(1, bottom); g.fillStyle = l; g.fillRect(0, 0, 4, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.scene.background = t;
    if (fog) this.scene.fog = new THREE.Fog(bottom, near, far);
  }
  lights(range = 20, sun = 2.4, amb = 1.7, dir: [number, number, number] = [8, 16, 6]) {
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#aac3ff', amb));
    const s = this.sun = new THREE.DirectionalLight('#fff8e6', sun); s.position.set(...dir); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0008; s.shadow.normalBias = 0.03; s.shadow.radius = 4;
    Object.assign(s.shadow.camera, { left: -range, right: range, top: range, bottom: -range, near: 1, far: 80 }); s.userData.o = new THREE.Vector3(...dir);
    this.scene.add(s, s.target);
  }
  /** 그림자가 플레이어를 따라가게 한다. */
  sunAt(x: number, y: number, z: number) { const o = this.sun.userData.o as THREE.Vector3; this.sun.position.set(x + o.x, y + o.y, z + o.z); this.sun.target.position.set(x, y, z); }

  // ── 손맛 ──
  burst(p: THREE.Vector3, color: string, n = 12, power = 5) {
    for (let i = 0; i < (this.ctx.reduced ? 3 : n); i++) {
      const m = this.box(0.22, 0.22, 0.22, color); m.castShadow = false; m.position.copy(p);
      this.parts.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * power * 1.6, Math.random() * power + 1.5, (Math.random() - 0.5) * power * 1.6), life: 0.4 + Math.random() * 0.4 });
    }
  }
  shake(power = 0.3, s = 0.2) { if (!this.ctx.reduced) { this.shakeP = power; this.shakeT = s; } }
  float(p: THREE.Vector3, s: string, color = '#ffffff') {
    const v = p.clone().project(this.camera), box = document.getElementById('float'); if (!box || v.z > 1) return;
    const e = document.createElement('span'); e.textContent = s; e.style.cssText = `left:${(v.x + 1) * 50}%;top:${(1 - v.y) * 50}%;color:${color}`; box.append(e); setTimeout(() => e.remove(), 800);
  }

  // ── 입력 ──
  private ptr(type: string, fn: (e: PointerEvent, x: number, y: number) => void) {
    const el = this.renderer.domElement, h = (e: Event) => { if (!this.live) return; const p = e as PointerEvent, r = el.getBoundingClientRect(); fn(p, ((p.clientX - r.left) / r.width) * 2 - 1, 1 - ((p.clientY - r.top) / r.height) * 2); };
    el.addEventListener(type, h); this.offs.push(() => el.removeEventListener(type, h));
  }
  /** 좌표는 화면 가운데가 0, 끝이 ±1 */
  down(fn: (x: number, y: number) => void) { this.ptr('pointerdown', (e, x, y) => { try { this.renderer.domElement.setPointerCapture(e.pointerId); } catch { /* 합성 이벤트 */ } fn(x, y); }); }
  move(fn: (x: number, y: number, held: boolean) => void) { this.ptr('pointermove', (e, x, y) => fn(x, y, e.buttons > 0)); }
  up(fn: (x: number, y: number) => void) { this.ptr('pointerup', (_e, x, y) => fn(x, y)); this.ptr('pointercancel', (_e, x, y) => fn(x, y)); }
  press(fn: (d: Dir) => void) { this.offs.push(this.ctx.input.onPress(d => { if (this.live) fn(d); })); }
  /** 밀기 한 번을 방향으로. 거의 안 움직였으면 tap */
  swipe(fn: (d: 'left' | 'right' | 'up' | 'down' | 'tap') => void) {
    let s: { x: number; y: number } | null = null;
    const px = (x: number, y: number) => ({ x: x * this.renderer.domElement.clientWidth / 2, y: y * this.renderer.domElement.clientHeight / 2 });
    const judge = (x: number, y: number, last: boolean) => {
      if (!s) return; const p = px(x, y), dx = p.x - s.x, dy = p.y - s.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) { if (last) { s = null; fn('tap'); } return; }
      s = null; fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'up' : 'down'));
    };
    this.down((x, y) => { s = px(x, y); }); this.move((x, y) => judge(x, y, false)); this.up((x, y) => judge(x, y, true));
  }
  dispose() {
    this.offs.forEach(f => f()); this.geos.forEach(g => g.dispose()); this.mats.forEach(m => m.dispose());
    this.scene.traverse(o => { if (!(o instanceof THREE.Mesh || o instanceof THREE.Points)) return; (o.geometry as THREE.BufferGeometry).dispose(); if (o instanceof THREE.InstancedMesh) o.dispose(); for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) { m.map?.dispose(); m.dispose(); } });
    if (this.scene.background instanceof THREE.Texture) this.scene.background.dispose(); this.sun?.shadow.map?.dispose(); this.scene.clear();
  }
}

/** ready로 모델을 먼저 불러온 뒤 시작한다. */
export function threeGame(Main: new (ctx: GameCtx, r: THREE.WebGLRenderer) => TGame, ready?: () => Promise<unknown>): GameFactory {
  return async ctx => {
    await ready?.();
    const box = ctx.mount, r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; box.append(r.domElement);
    const resize = () => { r.setSize(box.clientWidth, box.clientHeight); game?.fit(); };
    let game: TGame | undefined; resize(); game = new Main(ctx, r); game.init();
    const ro = new ResizeObserver(resize); ro.observe(box);
    let last = performance.now(), run = true;
    r.setAnimationLoop(() => { const n = performance.now(), dt = Math.min(0.1, (n - last) / 1000); last = n; if (run) game!.step(dt); });
    (window as unknown as Record<string, unknown>).__scene = () => game;
    return {
      start() { game!.live = true; game!.begin(); },
      pause() { run = false; }, resume() { run = true; },
      restart() { run = true; ctx.dock.innerHTML = ''; game!.dispose(); game = new Main(ctx, r); game.init(); },
      destroy() { ro.disconnect(); r.setAnimationLoop(null); game!.dispose(); r.dispose(); r.domElement.remove(); },
    };
  };
}
