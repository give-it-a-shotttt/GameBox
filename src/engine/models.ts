import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/** 블렌더에서 만든 GLB를 읽어 이름으로 꺼낸다. 재질과 도형은 복제본끼리 나눠 쓴다. */
export class Models {
  private map = new Map<string, THREE.Object3D>();
  static async load(url: string) {
    const m = new Models(), r = await new GLTFLoader().loadAsync(url);
    r.scene.updateMatrixWorld(true); for (const o of r.scene.children) { o.traverse(c => { if (c instanceof THREE.Mesh) { c.castShadow = c.receiveShadow = true; const q = c.material as THREE.MeshStandardMaterial; if (q.name.includes('glass')) { q.roughness = 0.15; q.metalness = 0.2; } } }); m.map.set(o.name, o); } return m;
  }
  get(name: string): THREE.Object3D { const o = this.map.get(name); if (!o) throw new Error(`모델 없음: ${name}`); return o.clone(); }
  names() { return [...this.map.keys()]; }
}
/** 모든 재질을 한 색으로 칠한 복제본 */
export function tint(o: THREE.Object3D, name: RegExp, color: string) { o.traverse(c => { if (c instanceof THREE.Mesh && name.test((c.material as THREE.Material).name)) { c.material = (c.material as THREE.MeshStandardMaterial).clone(); (c.material as THREE.MeshStandardMaterial).color.set(color); } }); return o; }
/** 글자를 그린 판. 안내 표지에 쓴다. */
const SIGNS = new Map<string, THREE.Mesh>();
export function sign(s: string, bg: string, fg = '#ffffff', h = 1.2) {
  const id = [s, bg, fg, h].join('|'), old = SIGNS.get(id); if (old) return old.clone();
  const c = document.createElement('canvas'), g = c.getContext('2d')!, f = '700 72px "Pretendard Variable", Pretendard, sans-serif'; g.font = f; const w = Math.ceil(g.measureText(s).width) + 72; c.width = w; c.height = 116; g.font = f; g.fillStyle = bg; g.beginPath(); g.roundRect(0, 0, w, 116, 36); g.fill(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, 62);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry((h * w) / 116, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, fog: false })); SIGNS.set(id, m); return m.clone();
}
/** 빠르게 스쳐 가는 바람 줄. speed 0~1 */
export class Streaks {
  m: THREE.InstancedMesh; private p: { x: number; y: number; z: number }[] = []; private o = new THREE.Object3D();
  constructor(parent: THREE.Object3D, private n = 70, private r = 9, private depth = 60, color = '#ffffff') { this.m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.03, 1), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5, fog: false }), n); this.m.frustumCulled = false; parent.add(this.m); for (let i = 0; i < n; i++) this.p.push(this.spot(true)); }
  private spot(any: boolean) { const a = Math.random() * 6.3, r = this.r * (0.55 + Math.random() * 0.8); return { x: Math.cos(a) * r, y: Math.sin(a) * r, z: any ? -Math.random() * this.depth : -this.depth }; }
  /** 카메라에 붙여 쓰므로 카메라 기준 좌표다 */
  tick(dt: number, k: number, v = 90) { (this.m.material as THREE.MeshBasicMaterial).opacity = 0.55 * Math.max(0, k); for (let i = 0; i < this.n; i++) { let q = this.p[i]!; q.z += v * dt; if (q.z > 2) q = this.p[i] = this.spot(false); this.o.position.set(q.x, q.y, q.z); this.o.scale.set(1, 1, 1 + k * 7); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); } this.m.instanceMatrix.needsUpdate = true; }
}
