export type Foe = 'ad' | 'mail' | 'glass' | 'virus' | 'update' | 'blue';
export type Item = 'bullet' | 'bomb' | 'wall' | 'heart' | 'laser' | 'foe';
/** 붙여넣을 때 쓰는 메모리 */
export const COST: Record<Item, number> = { bullet: 8, wall: 15, bomb: 25, laser: 35, foe: 45, heart: 60 };
export const NAME: Record<Item | Foe, string> = { bullet: '탄', bomb: '폭탄', wall: '창', heart: '하트', laser: '레이저', foe: '적', ad: '광고 창', mail: '스팸 편지', glass: '모래시계', virus: '바이러스', update: '강제 업데이트', blue: '파란 화면' };
export const FOLDERS = ['바탕화면', '내려받은 것들', '사진첩', '휴지통', '강제 업데이트', '받은 편지함', '오래된 백업', '잠긴 폴더', '이름 없는 폴더', '파란 화면'];
export const BOSS = new Set<Foe>(['update', 'blue']);
const W: Foe[][][] = [
  [['ad'], ['ad', 'ad']], [['mail', 'mail'], ['ad', 'mail', 'mail']], [['virus'], ['virus', 'ad', 'mail']], [['glass'], ['glass', 'mail', 'mail'], ['virus', 'glass']], [['mail', 'mail'], ['update']],
  [['mail', 'mail', 'mail', 'mail'], ['ad', 'ad', 'mail', 'mail']], [['virus', 'virus'], ['glass', 'glass', 'ad']], [['glass', 'glass', 'mail'], ['ad', 'ad', 'virus', 'virus']], [['virus', 'virus', 'glass'], ['mail', 'mail', 'mail', 'glass', 'glass'], ['ad', 'ad', 'virus']], [['ad', 'mail', 'virus'], ['blue']],
];
export const waves = (n: number): Foe[][] => W[Math.min(9, n)]!.map(w => w.slice());
