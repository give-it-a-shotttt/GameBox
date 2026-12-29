export interface Box { x: number; z: number; w: number; d: number; h: number }
export interface Orb { x: number; y: number; z: number; r: number }
export type Sun = [number, number, number];
/** 해가 있는 방향(단위 벡터). el은 높이각, az는 방위각(라디안) */
export const sunDir = (az: number, el: number): Sun => [Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)];
/** 땅 위 한 점에서 해 쪽으로 선을 그어 건물이나 나무에 막히면 그늘이다. 화면의 그림자와 같은 계산이다. */
export function shaded(x: number, z: number, s: Sun, boxes: Box[], orbs: Orb[], y = 0.4): boolean {
  for (const b of boxes) {
    let t0 = 0, t1 = (b.h - y) / s[1]; const ax = [[b.x - b.w / 2 - x, b.x + b.w / 2 - x, s[0]], [b.z - b.d / 2 - z, b.z + b.d / 2 - z, s[2]]] as const; let ok = t1 > 0;
    for (const [lo, hi, d] of ax) { if (Math.abs(d) < 1e-6) { if (lo > 0 || hi < 0) ok = false; continue; } const p = lo / d, q = hi / d; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)); }
    if (ok && t0 < t1) return true;
  }
  for (const o of orbs) { const px = o.x - x, py = o.y - y, pz = o.z - z, t = px * s[0] + py * s[1] + pz * s[2]; if (t > 0 && px * px + py * py + pz * pz - t * t < o.r * o.r) return true; }
  return false;
}
/** 12일. 한낮에 가까울수록 해가 높아 그늘이 짧다. el: 시작과 끝 높이각(도), turn: 하루 동안 도는 각(도) */
export const DAYS = [{ n: '아침', el: [30, 38], turn: 40, need: 4 }, { n: '오전', el: [38, 46], turn: 50, need: 5 }, { n: '정오', el: [54, 60], turn: 60, need: 5 }, { n: '오후', el: [46, 38], turn: 70, need: 6 }, { n: '늦은 오후', el: [36, 27], turn: 90, need: 6 }, { n: '한여름 아침', el: [34, 48], turn: 80, need: 7 }, { n: '불볕 정오', el: [60, 64], turn: 70, need: 6 }, { n: '구름 많은 날', el: [58, 62], turn: 60, need: 7 }, { n: '노을', el: [28, 20], turn: 120, need: 8 }, { n: '가장 긴 날', el: [30, 62], turn: 150, need: 9 }, { n: '열대야 전', el: [50, 26], turn: 160, need: 9 }, { n: '여름의 끝', el: [62, 22], turn: 200, need: 10 }] as const;
