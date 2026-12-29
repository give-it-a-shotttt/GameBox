/** 되감기 고속도로 규칙. 화면과 무관한 계산만 둔다. */
export const SCENE_LEN = 1150, TOTAL = SCENE_LEN * 5;
export const LANES = [-5.25, -1.75, 1.75, 5.25];
export const laneX = (l: number) => LANES[l]!;
/** 진행 0~1에 따른 속도(m/s) */
export const speedAt = (p: number) => 38 + 30 * Math.min(1, p) ** 0.8;
/** 다음 사고까지의 거리. 이웃 차선으로 옮길 시간은 늘 남는다. */
export const spacing = (p: number) => 58 - 4 * p;
/** 파편이 모이기 시작하는 때(도착 몇 초 전) */
export const warnTime = (p: number) => 2.1 - 0.35 * p;
/** 비어 있을 차선. 한 번에 한 칸, 초반에만 두 칸까지 옮긴다. */
export function nextLane(r: () => number, l: number, p: number) {
  const m = p < 0.3 && r() < 0.25 ? 2 : 1, d = Math.floor(r() * (m * 2 + 1)) - m;
  return Math.max(0, Math.min(3, l + d));
}
