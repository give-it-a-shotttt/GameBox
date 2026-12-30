import { icon } from '../core/icons';
import { assign, type Binds, dirsOf, keyName, keymap, LOCKED, ROWS, SLOTS, type Style, styled } from '../core/keys';
import type { Dir, GameMeta } from '../core/types';

const ARROWS = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];
const cap = (code: string, label: string | undefined, kind: string, cls = '') => `<span class="k ${label ? kind : 'off'} ${cls}"><b>${keyName(code)}</b>${label ? `<i>${label.split(/\s*\/\s*/).join(cls === 'w' ? ' / ' : '<br>')}</i>` : ''}</span>`;

/** 자판 그림. 이 게임에서 쓰는 키에만 색과 이름이 붙는다. */
export function guide(m: GameMeta, b: Binds): string {
  if (!m.ctl && !m.raw) return m.keyNote ? `<p class="keys">${icon('keyboard', 16)}${m.keyNote}</p>` : '';
  const map = keymap(m, b), main = new Set(Object.values(b).flat()), of = (c: string) => m.raw?.[c] ?? (main.has(c) && map[c] ? m.ctl![map[c]!] : undefined), kind = (c: string) => (map[c] && !map[c]!.startsWith('action') && !m.raw?.[c] ? 'mv' : `a${(m.raw?.[c] ? 'action' : map[c] ?? '').replace('action', '') || 1}`);
  const block = ROWS.map((r, i) => `<div style="margin-left:${i * 10}px">${r.map(c => cap(c, of(c), kind(c))).join('')}</div>`).join(''), shown = new Set([...ROWS.flat(), ...ARROWS]);
  const wide = ['ShiftLeft', 'Space'].filter(of).map(c => cap(c, of(c), kind(c), 'w')).join(''), more = [...main].filter(c => !shown.has(c) && !['ShiftLeft', 'ShiftRight', 'Space'].includes(c) && of(c)).map(c => cap(c, of(c), kind(c), 'w')).join('');
  const left = ROWS.flat().some(of) || wide || more, right = ARROWS.some(of);
  return `<div class="kbd" aria-hidden="true">${left ? `<div class="blk">${block}${wide || more ? `<div class="last">${wide}${more}</div>` : ''}</div>` : ''}${right ? `<div class="arr">${ARROWS.map((c, i) => cap(c, of(c), kind(c), `r${i}`)).join('')}</div>` : ''}</div>${m.keyNote ? `<p class="keys">${m.keyNote}</p>` : ''}`;
}

/** 키 바꾸기 창의 내용과 동작 */
export function editor(root: HTMLElement, m: GameMeta, start: Binds, style: Style, save: (b: Binds) => void, pick: (s: Style) => Binds, close: () => void): (e: KeyboardEvent) => void {
  let b = start, wait: { d: Dir; i: number } | null = null, msg = '';
  const names: Partial<Record<Dir, string>> = { left: '왼쪽', right: '오른쪽', up: '위', down: '아래' };
  const draw = () => {
    root.innerHTML = `<h2 id="dt">키 바꾸기</h2><p class="how">바꿀 칸을 누른 다음 새 키를 누르세요</p>${styled(m) ? `<div class="styles" role="group" aria-label="손 놓는 방식">${(['asdf', 'wasd'] as const).map(s => `<button type="button" data-style="${s}" aria-pressed="${s === style}">${s === 'asdf' ? '<b>방향키 + ASDF</b><span>오른손으로 움직이기</span>' : '<b>WASD + F E Q R</b><span>왼손으로 움직이기</span>'}</button>`).join('')}</div>` : ''}<ul class="binds">${dirsOf(m).map(d => { const l = b[d] ?? [], n = names[d], t = m.ctl![d]!; return `<li><span>${n ? `${n}${t !== n ? ` <small>${t}</small>` : ''}` : t}</span><div>${Array.from({ length: SLOTS }, (_, i) => { const on = wait?.d === d && wait.i === i; return `<button type="button" class="cap ${on ? 'on' : ''}" data-d="${d}" data-i="${i}" aria-label="${n ?? t} ${i + 1}번째 키 ${l[i] ? keyName(l[i]!) : '없음'}">${on ? '누르세요' : l[i] ? keyName(l[i]!) : '+'}</button>`; }).join('')}</div></li>`; }).join('')}</ul>
      <p class="note" role="status">${msg}</p><div class="acts"><button type="button" class="btn secondary" data-reset>기본 키로</button><button type="button" class="btn primary" data-done>완료</button></div>`;
    root.querySelectorAll<HTMLButtonElement>('.cap').forEach(q => q.onclick = () => { wait = { d: q.dataset.d as Dir, i: Number(q.dataset.i) }; msg = '지금 쓸 키를 누르세요. 그만두려면 Esc'; draw(); });
    root.querySelector<HTMLElement>('[data-reset]')!.onclick = () => { b = pick(style); wait = null; msg = '기본 키로 되돌렸어요'; draw(); };
    root.querySelectorAll<HTMLButtonElement>('[data-style]').forEach(q => q.onclick = () => { style = q.dataset.style as Style; b = pick(style); wait = null; msg = '모든 게임에 적용했어요. 따로 바꾼 게임은 그대로예요'; draw(); });
    const done = root.querySelector<HTMLElement>('[data-done]')!; done.onclick = close; (wait ? root.querySelector<HTMLElement>('.cap.on')! : done).focus({ preventScroll: true });
  };
  draw();
  return e => {
    if (!wait) { if (e.code === 'Escape') { e.preventDefault(); close(); } return; } e.preventDefault(); if (e.repeat) return;
    if (e.code === 'Escape') { wait = null; msg = ''; draw(); return; } if (LOCKED.includes(e.code) || m.raw?.[e.code]) { msg = `${keyName(e.code)} 키는 다른 곳에 쓰고 있어서 고를 수 없어요`; draw(); return; }
    const from = dirsOf(m).find(d => d !== wait!.d && b[d]?.includes(e.code)); b = assign(b, wait.d, wait.i, e.code); wait = null; const empty = dirsOf(m).find(d => !b[d]?.length); msg = empty ? `${names[empty] ?? m.ctl![empty]} 키가 비었어요. 새로 정해 주세요` : from ? `${keyName(e.code)} 키를 ${names[from] ?? m.ctl![from]}에서 옮겼어요` : '바꿨어요'; save(b); draw();
  };
}
