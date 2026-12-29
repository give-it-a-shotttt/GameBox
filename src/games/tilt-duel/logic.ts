/** 기우뚱 대결 규칙. 각도는 라디안, 몸무게 1은 60kg이다. */
export const MAX_TILT = 0.36;
/** 판의 한 걸음. q는 오른쪽 무게 − 왼쪽 무게(거리 반영) */
export function swing(th: number, om: number, q: number, dt: number) {
  om = (om + (q * 1.9 - th * 4.2) * dt) * Math.exp(-2.6 * dt); th += om * dt;
  if (Math.abs(th) > MAX_TILT) { th = Math.sign(th) * MAX_TILT; om *= -0.15; } return { th, om };
}
/** 무거울수록 비탈에서 잘 미끄러진다. 살짝 기운 판에서는 버틴다. */
export const slide = (th: number, w: number) => { const a = Math.abs(th) - 0.05; return a <= 0 ? 0 : Math.sign(th) * a * (0.55 + 0.75 * (w - 1)); };
/** 반대쪽을 찍었을 때 튀어 오르는 빠르기. 끝에 서 있을수록, 무거울수록 높다. */
export const launch = (power: number, at: number, w: number) => Math.min(430, 260 * power * (0.35 + at) * (0.8 + 0.25 * w));
export interface Rival { name: string; w: number; sp: number; tell: number; rest: number; sk: number; len: number; wind: number; tip: string }
export const RIVALS: Rival[] = [
  { name: '골목 신인', w: 1, sp: 62, tell: 0.42, rest: 0.9, sk: 0.1, len: 116, wind: 0, tip: '때려서 무겁게 만들어요' },
  { name: '깃털 무용수', w: 0.8, sp: 96, tell: 0.36, rest: 0.75, sk: 0.25, len: 114, wind: 0, tip: '가벼워서 멀리 날아가요' },
  { name: '밀가루 장사', w: 1.7, sp: 60, tell: 0.4, rest: 0.75, sk: 0.35, len: 112, wind: 0, tip: '무거워서 비탈에 약해요' },
  { name: '빨간 모자', w: 1.1, sp: 92, tell: 0.32, rest: 0.6, sk: 0.45, len: 106, wind: 0, tip: '지렛대를 즐겨 써요' },
  { name: '삿갓 도사', w: 1, sp: 88, tell: 0.3, rest: 0.55, sk: 0.55, len: 104, wind: 22, tip: '바람이 불기 시작해요' },
  { name: '초록 도깨비', w: 1.4, sp: 94, tell: 0.28, rest: 0.5, sk: 0.7, len: 98, wind: 14, tip: '힘도 세고 발도 빨라요' },
  { name: '밤의 권투사', w: 1.2, sp: 108, tell: 0.24, rest: 0.4, sk: 0.85, len: 94, wind: 0, tip: '쉬지 않고 때려요' },
  { name: '구름 왕', w: 1.6, sp: 106, tell: 0.22, rest: 0.34, sk: 1, len: 88, wind: 30, tip: '마지막 상대예요' },
];
