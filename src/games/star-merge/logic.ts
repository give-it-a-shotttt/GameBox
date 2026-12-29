/** 별 11단계. 두 개가 닿으면 다음 단계가 된다. */
export const RADII = [22, 30, 40, 50, 62, 76, 90, 106, 122, 140, 160];
export const MAX = RADII.length - 1;
export const points = (level: number) => ((level + 1) * (level + 2)) / 2;
/** 처음 다섯 단계만 손에 들어온다. */
export const nextLevel = (r: number) => (r < 0.32 ? 0 : r < 0.6 ? 1 : r < 0.8 ? 2 : r < 0.94 ? 3 : 4);
