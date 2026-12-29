export type Ch = '퍽' | '쿵' | '탕' | '쾅' | '꽁';
export type Kind = 'thug' | 'gun' | 'bomb' | 'snow' | 'shield' | 'horn' | 'giant' | 'hush';
export const COLOR: Record<Ch, string> = { 퍽: '#ffc53d', 쿵: '#ff7a59', 탕: '#5fd6ff', 쾅: '#ff5a5f', 꽁: '#9fd8ff' };
/** 커질수록 길어지는 소리 */
export const WORD: Record<Ch, string[]> = { 퍽: ['퍽', '퍼퍽', '퍼버벅', '퍼버버벅'], 쿵: ['쿵', '쿠쿵', '쿠구궁', '쿠구구궁'], 탕: ['탕', '타탕', '타다당', '타다다당'], 쾅: ['쾅', '콰쾅', '콰광쾅', '콰과과광'], 꽁: ['꽁', '꼬꽁', '꽁꽁꽁', '꽁꽁꽁꽁'] };
export const MAX_LV = 4;
export const HP: Record<Kind, number> = { thug: 4, gun: 3, bomb: 3, snow: 6, shield: 5, horn: 34, giant: 46, hush: 58 };
export const BOSS = new Set<Kind>(['horn', 'giant', 'hush']);
export const damage = (c: Ch, lv: number) => ({ 퍽: 2, 쿵: 3, 탕: 2.5, 쾅: 4, 꽁: 1 })[c] * lv ** 1.15;
/** 화마다 무리가 차례로 온다 */
export const EPISODES: { name: string; waves: Kind[][] }[] = [
  { name: '첫 소리', waves: [['thug'], ['thug', 'thug'], ['thug', 'thug', 'thug']] },
  { name: '총소리', waves: [['gun'], ['thug', 'thug', 'gun'], ['gun', 'gun', 'thug']] },
  { name: '펑펑 가방', waves: [['bomb'], ['thug', 'thug', 'bomb'], ['bomb', 'bomb', 'gun']] },
  { name: '확성기 등장', waves: [['thug', 'thug'], ['horn']] },
  { name: '철판 부대', waves: [['shield'], ['shield', 'thug', 'thug'], ['shield', 'shield', 'gun']] },
  { name: '때아닌 눈', waves: [['snow'], ['snow', 'thug', 'thug'], ['snow', 'gun', 'gun']] },
  { name: '옥상 싸움', waves: [['gun', 'gun', 'thug'], ['shield', 'bomb', 'thug'], ['snow', 'bomb', 'gun']] },
  { name: '발소리의 주인', waves: [['thug', 'thug', 'thug'], ['giant']] },
  { name: '시끄러운 밤', waves: [['thug', 'thug', 'thug', 'thug'], ['gun', 'gun', 'bomb', 'thug'], ['snow', 'shield', 'gun']] },
  { name: '무너지는 골목', waves: [['bomb', 'bomb', 'thug', 'thug'], ['shield', 'shield', 'bomb'], ['snow', 'snow', 'gun']] },
  { name: '조용해지는 거리', waves: [['shield', 'gun', 'gun', 'thug'], ['snow', 'snow', 'bomb', 'thug'], ['shield', 'shield', 'gun', 'bomb', 'thug']] },
  { name: '쉿', waves: [['thug', 'gun', 'bomb'], ['hush']] },
];
