const P = 'gamebox:';
export function load<T>(key: string, def: T): T {
  try { const v = localStorage.getItem(P + key); return v === null ? def : JSON.parse(v) as T; } catch { return def; }
}
export function save(key: string, v: unknown): void {
  try { localStorage.setItem(P + key, JSON.stringify(v)); } catch { /* 저장이 막힌 환경에서는 기록 없이 진행 */ }
}
export const best = (slug: string) => load<number>(`best:${slug}`, 0);
export function recordPlay(slug: string) {
  save('recent', [slug, ...load<string[]>('recent', []).filter(s => s !== slug)].slice(0, 8));
}
