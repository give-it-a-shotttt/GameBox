import '../styles/fonts.css';
import '../styles/tokens.css';
import '../styles/base.css';
import './home.css';
import { CATEGORIES, CATEGORY_LABEL, GAMES, bySlug } from '../core/catalog';
import type { GameMeta } from '../core/types';
import { icon } from '../core/icons';
import { best, load } from '../core/storage';
import { applyTheme, toggleTheme } from '../core/theme';
import { find } from './search';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const FEATURED = ['soul-hunter', 'scrap-squad', 'penguin-bombers', 'flame-hoops', 'rewind-road', 'sound-brawl'].map(s => bySlug(s)!);
const HOVER = matchMedia('(hover: hover)'), CALM = matchMedia('(prefers-reduced-motion: reduce)');
let cat: string = 'all', query = '', slide = 0;
const LOGO = `<a class="logo" href="/" aria-label="GameBox 홈"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="var(--primary-default)"/><path d="M9 11.5h6M12 8.5v6" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="21.5" cy="11.5" r="2.6" fill="#fff"/><path d="M9 20.5c4 4.4 10 4.4 14 0" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></svg><span>GameBox</span></a>`;

applyTheme();
$('#gnb').innerHTML = `<div class="wrap bar">${LOGO}
  <form class="search" role="search"><label class="sr" for="q">게임 검색</label>${icon('search', 20)}<input id="q" type="search" placeholder="게임 이름이나 초성으로 찾기" autocomplete="off" enterkeyhint="search"><button type="button" class="clear" aria-label="검색어 지우기" hidden>${icon('close', 16)}</button></form>
  <div class="acts"><button class="ibtn" id="lucky" aria-label="아무 게임이나 하기">${icon('shuffle', 24)}</button><button class="ibtn" id="theme"></button></div></div>`;
$('#main').innerHTML = `
  <section class="wrap billboard" aria-label="추천 게임"></section>
  <section class="wrap recent" aria-labelledby="rt" hidden><h2 id="rt" class="sec">최근에 한 게임</h2><div class="row"></div></section>
  <section class="wrap" id="games" aria-labelledby="gt" tabindex="-1">
    <div class="head"><h2 id="gt" class="sec">모든 게임</h2><p class="count" role="status" aria-live="polite"></p></div>
    <div class="chips" role="tablist" aria-label="게임 분류">${CATEGORIES.map(c => `<button role="tab" data-c="${c.id}" aria-controls="grid">${c.label}</button>`).join('')}</div>
    <div class="grid" id="grid" role="tabpanel"></div>
  </section>`;
$('#footer').innerHTML = `<div class="wrap"><div class="ft">${LOGO}<a class="lic" href="/licenses.txt">오픈소스 고지</a></div><p>게임, 그림, 소리를 모두 직접 만들었어요. 점수와 진행 기록은 지금 쓰는 브라우저에만 저장돼요.</p></div>`;
document.body.insertAdjacentHTML('beforeend', `<button class="totop" aria-label="맨 위로" hidden>${icon('arrowUp', 20)}</button>`);

// ── 추천 게임 ──
function billboard() {
  const g = FEATURED[slide]!;
  $('.billboard').innerHTML = `<div class="bb"><div class="tx"><p class="eb">추천 게임</p><h1>${g.title}</h1><p class="ds">${g.tagline}</p><a class="btn primary lg" href="/play/${g.slug}/">${icon('play', 20)}바로 하기</a></div>
    <a class="im" href="/play/${g.slug}/" tabindex="-1" aria-hidden="true"><img src="/hero/${g.slug}.webp" alt="" width="960" height="540" fetchpriority="high"></a>
    <div class="pg"><button class="ibtn" data-d="-1" aria-label="이전 추천 게임">${icon('back', 20)}</button><span class="num" aria-live="polite">${slide + 1} / ${FEATURED.length}</span><button class="ibtn next" data-d="1" aria-label="다음 추천 게임">${icon('back', 20)}</button></div></div>`;
  $('.billboard img').addEventListener('error', e => (e.target as HTMLElement).remove());
}
$('.billboard').addEventListener('click', e => { const d = (e.target as HTMLElement).closest<HTMLElement>('[data-d]')?.dataset.d; if (!d) return; slide = (slide + Number(d) + FEATURED.length) % FEATURED.length; billboard(); $(`.billboard [data-d="${d}"]`).focus(); });

// ── 카드 ──
function card(g: GameMeta, small = false) {
  const b = best(g.slug), tags = [g.isNew ? '<em class="badge new">새 게임</em>' : '', g.engine === '3D' ? '<em class="badge">3D</em>' : g.pixel ? '<em class="badge">도트</em>' : ''].join('');
  return `<a class="card" href="/play/${g.slug}/" data-s="${g.slug}"><span class="th" style="--a:${g.bg[0]};--b:${g.bg[1]}"><img class="still" src="/thumbs/${g.slug}.webp" alt="" width="480" height="360" loading="lazy" decoding="async">${small || !tags ? '' : `<span class="bd">${tags}</span>`}</span>
    <span class="nm">${g.title}</span>${small ? '' : `<span class="tg">${g.tagline}</span>`}${b ? `<span class="bs">최고 <b class="num">${b.toLocaleString()}</b>${g.unit ?? '점'}</span>` : ''}</a>`;
}
function grid() {
  const list = find(GAMES.filter(g => cat === 'all' || g.category === cat || g.engine === cat || (cat === '도트' && !!g.pixel)), query, CATEGORY_LABEL), el = $('#grid');
  document.querySelectorAll<HTMLElement>('.chips [role=tab]').forEach(t => { const on = t.dataset.c === cat; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on) el.setAttribute('aria-label', t.textContent!); });
  $('.count').innerHTML = `<b class="num">${list.length}</b>개`;
  el.innerHTML = list.length ? list.map(g => card(g)).join('') : `<div class="empty"><span class="ci">${icon('search', 36)}</span><h3>검색 결과가 없어요</h3><p>다른 낱말로 찾거나 전체 게임을 둘러보세요</p><button class="btn m secondary" id="all">전체 게임 보기</button></div>`;
}
function recent() {
  const r = load<string[]>('recent', []).map(s => bySlug(s)).filter((g): g is GameMeta => !!g), s = $('.recent'); s.hidden = !r.length; s.querySelector('.row')!.innerHTML = r.map(g => card(g, true)).join('');
}
document.addEventListener('error', e => { const i = e.target as HTMLElement; if (i.classList?.contains('still')) { i.outerHTML = `<span class="noimg">${icon('controller', 32)}</span>`; } }, true);

// 마우스를 올리거나 키보드로 고르면 플레이 장면을 재생한다. 처음 한 번만 내려받는다.
function preview(c: HTMLElement) {
  if (CALM.matches || c.querySelector('.strip')) return;
  const i = new Image(); i.className = 'strip'; i.alt = ''; i.onload = () => { if (c.matches(':hover, :focus-visible') && !c.querySelector('.strip')) c.querySelector('.th')!.append(i); }; i.src = `/previews/${c.dataset.s}.webp`;
  if (!document.querySelector(`link[href="/play/${c.dataset.s}/"]`)) { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = `/play/${c.dataset.s}/`; document.head.append(l); }
}
const stop = (c: HTMLElement) => c.querySelector('.strip')?.remove();
document.addEventListener('pointerover', e => { const c = (e.target as HTMLElement).closest<HTMLElement>('.card'); if (c && HOVER.matches && (e as PointerEvent).pointerType === 'mouse') preview(c); });
document.addEventListener('pointerout', e => { const c = (e.target as HTMLElement).closest<HTMLElement>('.card'); if (c && !c.contains((e as PointerEvent).relatedTarget as Node)) stop(c); });
document.addEventListener('focusin', e => { const c = e.target as HTMLElement; if (c.matches?.('.card:focus-visible')) preview(c); });
document.addEventListener('focusout', e => { const c = e.target as HTMLElement; if (c.matches?.('.card')) stop(c); });

// ── 분류, 검색 ──
const tabs = $('.chips');
tabs.addEventListener('click', e => { const c = (e.target as HTMLElement).closest<HTMLElement>('[data-c]')?.dataset.c; if (c) { cat = c; grid(); } });
tabs.addEventListener('keydown', e => {
  const all = [...tabs.querySelectorAll<HTMLElement>('[role=tab]')], i = all.findIndex(t => t.dataset.c === cat), n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : -9; if (n === -9) return;
  e.preventDefault(); const t = all[(n + all.length) % all.length]!; cat = t.dataset.c!; grid(); t.focus(); t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
});
const q = $<HTMLInputElement>('#q'), clear = $('.clear');
const search = (v: string) => { const first = !query && !!v.trim(); query = v; clear.hidden = !v; if (v.trim()) cat = 'all'; grid(); $('.billboard').hidden = !!v.trim(); if (v.trim()) $('.recent').hidden = true; else recent(); if (first) scrollTo({ top: 0 }); };
q.addEventListener('input', () => search(q.value));
clear.addEventListener('click', () => { q.value = ''; search(''); q.focus(); });
$('.search').addEventListener('submit', e => { e.preventDefault(); const f = document.querySelector<HTMLElement>('#grid .card'); if (query.trim() && f) f.focus(); });
$('#grid').addEventListener('click', e => { if ((e.target as HTMLElement).closest('#all')) { q.value = ''; cat = 'all'; search(''); q.focus(); } });
addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); } });

// ── 위쪽 버튼 ──
$('#lucky').onclick = () => { location.href = `/play/${GAMES[Math.floor(Math.random() * GAMES.length)]!.slug}/`; };
const theme = $('#theme'), paint = () => { const d = document.documentElement.dataset.theme === 'dark'; theme.innerHTML = icon(d ? 'sun' : 'moon', 24); theme.setAttribute('aria-label', d ? '밝은 화면으로 바꾸기' : '어두운 화면으로 바꾸기'); document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg-default').trim()); };
theme.onclick = () => { toggleTheme(); paint(); }; paint();
const top = $('.totop'); addEventListener('scroll', () => { $('#gnb').classList.toggle('on', scrollY > 4); top.hidden = scrollY < innerHeight; }, { passive: true }); top.onclick = () => scrollTo({ top: 0, behavior: CALM.matches ? 'auto' : 'smooth' });

billboard(); recent(); grid();
// 게임을 하고 뒤로 돌아오면 최고 기록과 최근 목록을 새로 그린다.
addEventListener('pageshow', e => { if (e.persisted) { applyTheme(); paint(); recent(); grid(); } });
