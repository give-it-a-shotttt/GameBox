export const SHOP = [
  { n: '좋은 반죽', d: '누를 때마다 더 벌어요', base: 15, per: 0, tap: 1 }, { n: '꼬마 오븐', d: '저절로 빵을 구워요', base: 60, per: 2, tap: 0 }, { n: '빵 굽는 곰', d: '오븐보다 부지런해요', base: 480, per: 13, tap: 0 }, { n: '배달 새', d: '멀리까지 팔아 와요', base: 3600, per: 75, tap: 0 },
  { n: '케이크 탑', d: '손님이 줄을 서요', base: 26000, per: 410, tap: 0 }, { n: '구름 카페', d: '하루 종일 붐벼요', base: 190000, per: 2300, tap: 0 }, { n: '달 지점', d: '밤하늘에도 팔아요', base: 1400000, per: 13000, tap: 0 },
];
export const cost = (i: number, n: number) => Math.round(SHOP[i]!.base * 1.15 ** n);
/** 열 개를 모을 때마다 그 줄의 벌이가 두 배 */
export const boost = (n: number) => 2 ** Math.floor(n / 10);
export const perSec = (o: number[], star: number) => SHOP.reduce((s, x, i) => s + x.per * o[i]! * boost(o[i]!), 0) * (1 + star * 0.5);
export const perTap = (o: number[], star: number) => Math.round((1 + o[0]! * boost(o[0]!)) * (1 + star * 0.5) + perSec(o, star) * 0.04);
export const GOAL = (star: number) => 1_000_000 * 5 ** star;
export function won(n: number): string { if (n < 10000) return Math.floor(n).toLocaleString(); const u = ['', '만', '억', '조', '경']; let i = 0; while (n >= 10000 && i < 4) { n /= 10000; i++; } return `${n < 100 ? n.toFixed(1) : Math.floor(n).toLocaleString()}${u[i]}`; }
