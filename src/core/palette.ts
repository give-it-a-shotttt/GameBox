/** 게임 캔버스 색. 디자인 시스템 색(brand · sub · status · badge)에서 출발해 밝기만 늘린 묶음. */
export const C = {
  ink: '#1d2340', white: '#ffffff', paper: '#f5f5f5', gray: '#9e9e9e', dark: '#212121',
  blue: '#5b8cff', blueDeep: '#466ed0', blueDark: '#1d3575', blueSoft: '#cbdaff', sky: '#aac3ff',
  coral: '#ff7a59', coralDeep: '#aa4f37', coralSoft: '#ffbcac',
  violet: '#8b5cf6', violetDeep: '#5e3cad', violetSoft: '#c5aefa',
  green: '#2e9e6a', greenDeep: '#1e6b47', mint: '#7fd69a', mintSoft: '#bfe3cb',
  gold: '#ffc53d', goldDeep: '#e0a100', goldSoft: '#f0d080',
  red: '#e5484d', redDeep: '#b3262b', redSoft: '#f2a4a6',
  cyan: '#2a9bc8', cyanSoft: '#94cde4', orange: '#ffb074', orangeDeep: '#b45309', brown: '#8a5a3c', cream: '#fff8e6',
} as const;

export const hex = (c: string): number => parseInt(c.slice(1), 16);

/** 두 색을 섞는다. t=0이면 a. */
export function mix(a: string, b: string, t: number): string {
  const x = hex(a), y = hex(b);
  const ch = (s: number) => Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t);
  return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0');
}
export const lighten = (c: string, t = 0.3) => mix(c, '#ffffff', t);
export const darken = (c: string, t = 0.25) => mix(c, C.ink, t);
