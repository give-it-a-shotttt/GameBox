import type { GameMeta } from '../core/types';
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
export const chosung = (s: string) => [...s].map(c => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)]! : c; }).join('');
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '');
/** 이름, 설명, 분류에서 찾는다. 초성만 쳐도 찾는다. */
export function find(list: GameMeta[], q: string, label: Record<string, string>): GameMeta[] {
  const k = norm(q); if (!k) return list; const cho = /^[ㄱ-ㅎ]+$/.test(k);
  const rank = (g: GameMeta) => { const t = norm(g.title); if (cho) return chosung(t).startsWith(k) ? 0 : chosung(t).includes(k) ? 1 : -1; return t.startsWith(k) ? 0 : t.includes(k) ? 1 : norm(g.tagline + label[g.category] + g.engine).includes(k) ? 2 : -1; };
  return list.map(g => [g, rank(g)] as const).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]).map(x => x[0]);
}
