import type { GameCtx } from './types';
/** 처음 겪는 순간에 딱 한 번만 알려 준다 */
export function tip(ctx: GameCtx, id: string, msg: string) { if (ctx.demo || ctx.store.get(`tip-${id}`, 0)) return; ctx.store.set(`tip-${id}`, 1); ctx.toast(msg); }
