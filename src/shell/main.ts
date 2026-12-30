import '../styles/fonts.css';
import '../styles/tokens.css';
import '../styles/base.css';
import './shell.css';
import { bySlug, GAMES } from '../core/catalog';
import { Sfx } from '../core/audio';
import { icon, type IconName } from '../core/icons';
import { best, load, recordPlay, save } from '../core/storage';
import { applyTheme } from '../core/theme';
import type { Dir, GameCtx, GameFactory, GameInstance, Gesture, OverInfo } from '../core/types';

applyTheme();
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const q = new URLSearchParams(location.search);
const demo = q.has('demo');
const bare = q.has('bare');
if (bare) document.body.classList.add('bare');
const slug = location.pathname.split('/').filter(Boolean)[1] ?? '';
const meta = bySlug(slug);
const modules = import.meta.glob<{ default: GameFactory }>('../games/*/index.ts');
const layer = $('layer');
const stage = $('stage');

const GICON: Record<Gesture, IconName> = { tap: 'tap', drag: 'drag', swipe: 'swipe', hold: 'tap', move: 'move', keys: 'keyboard', aim: 'drag', draw: 'swipe' };
const KEYS: Record<string, Dir> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down', Space: 'action', KeyJ: 'action', ShiftLeft: 'action2', ShiftRight: 'action2', KeyK: 'action2',
};
const PADICON: Record<Dir, IconName> = { left: 'arrowLeft', right: 'arrowRight', up: 'arrowUp', down: 'arrowDown', action: 'lightning', action2: 'pause', action3: 'arrowUp' };
const PADLABEL: Record<Dir, string> = { left: '왼쪽', right: '오른쪽', up: '위', down: '아래', action: '동작', action2: '보조 동작', action3: '점프' };

type Phase = 'load' | 'ready' | 'play' | 'pause' | 'choose' | 'over';
let phase: Phase = 'load';
let inst: GameInstance | null = null;

function dialog(html: string, cls = ''): HTMLElement {
  layer.innerHTML = `<div class="dim"><div class="dialog ${cls}" role="dialog" aria-modal="true" aria-labelledby="dt" tabindex="-1">${html}</div></div>`;
  const d = layer.querySelector<HTMLElement>('.dialog')!;
  (d.querySelector<HTMLElement>('.primary') ?? d).focus({ preventScroll: true });
  return d;
}
const closeDialog = () => { layer.innerHTML = ''; };

if (!meta || !modules[`../games/${slug}/index.ts`]) {
  document.title = '게임을 찾을 수 없어요 | GameBox';
  dialog(`<h2 id="dt">게임을 찾을 수 없어요</h2><p class="how">주소가 잘못되었거나 없어진 게임이에요. 홈에서 다른 게임을 골라 주세요.</p>
    <div class="acts"><a class="btn primary" href="/">홈으로 가기</a></div>`);
} else void boot();

async function boot() {
  const m = meta!;
  document.title = `${m.title} | GameBox`;
  stage.style.setProperty('--g1', m.bg[0]); stage.style.setProperty('--g2', m.bg[1]);
  const sfx = new Sfx();
  const held = new Set<Dir>(), keys: Record<string, Dir> = { ...KEYS, ...m.map };
  const listeners = new Set<(d: Dir) => void>();
  const stats = new Map<string, HTMLElement>();

  $('hud').innerHTML = `
    <a class="ibtn" href="/" aria-label="홈으로">${icon('back')}</a><h1>${m.title}</h1>
    <div class="stats"><div class="stat"><small>최고</small><b class="num" id="best">${best(slug).toLocaleString()}</b></div>
    <div class="stat"><small>${m.unit === '단계' ? '단계' : '점수'}</small><b class="num" id="score">0</b></div></div>
    <button class="ibtn" id="snd"></button><button class="ibtn" id="pse" aria-label="일시정지">${icon('pause')}</button>`;
  const sndBtn = $('snd'), scoreEl = $('score'), statBox = document.querySelector('.stats')!;
  const paintSound = () => { sndBtn.innerHTML = icon(sfx.on ? 'soundOn' : 'soundOff'); sndBtn.setAttribute('aria-label', sfx.on ? '소리 끄기' : '소리 켜기'); };
  paintSound();
  sndBtn.onclick = () => { sfx.unlock(); sfx.toggle(); paintSound(); sndBtn.blur(); };
  $('pse').onclick = () => { if (phase === 'play') pause(); };

  let toastTimer = 0;
  const press = (d: Dir) => { if (phase === 'play') listeners.forEach(f => f(d)); };
  const ctx: GameCtx = {
    meta: m, mount: $('mount'), dock: $('dock'), demo, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, score: 0, sfx,
    setScore(n) { ctx.score = n; scoreEl.textContent = Math.floor(n).toLocaleString(); },
    addScore(n) { ctx.setScore(ctx.score + n); },
    stat(id, label, value) {
      let el = stats.get(id);
      if (!el) {
        const box = document.createElement('div'); box.className = 'stat';
        box.innerHTML = `<small>${label}</small><b class="num"></b>`; statBox.prepend(box);
        el = box.querySelector('b')!; stats.set(id, el);
      }
      const s = typeof value === 'number' ? value.toLocaleString() : value;
      if (el.textContent !== s) el.textContent = s;
    },
    toast(msg) {
      const t = $('toast'); t.textContent = msg; t.classList.add('on');
      clearTimeout(toastTimer); toastTimer = window.setTimeout(() => t.classList.remove('on'), 3000);
    },
    over: info => over(info ?? {}),
    choose: (title, options) => new Promise(res => {
      if (demo) { res(Math.floor(Math.random() * options.length)); return; }
      phase = 'choose'; inst?.pause(); held.clear();
      const d = dialog(`<h2 id="dt">${title}</h2><div class="choices">${options.map((o, i) =>
        `<button data-i="${i}"><b>${o.title}${o.tag ? `<em class="badge">${o.tag}</em>` : ''}</b><span>${o.desc}</span></button>`).join('')}</div>`);
      d.querySelectorAll<HTMLButtonElement>('button').forEach(b => b.onclick = () => {
        closeDialog(); phase = 'play'; sfx.tap(); inst?.resume(); res(Number(b.dataset.i));
      });
    }),
    store: { get: (k, def) => load(`g:${slug}:${k}`, def), set: (k, v) => save(`g:${slug}:${k}`, v) },
    input: {
      held: d => phase === 'play' && held.has(d),
      onPress(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    },
    pad(dirs, label = {}) {
      const side = (list: Dir[]) => `<div>${list.map(d => `<button data-d="${d}" aria-label="${label[d] ?? PADLABEL[d]}">${label[d] ? `<span>${label[d]}</span>` : icon(PADICON[d], 32)}</button>`).join('')}</div>`;
      const L: Dir[] = dirs.filter(d => d === 'left' || d === 'right');
      $('pad').innerHTML = side(L) + side(dirs.filter(d => !L.includes(d)));
      $('pad').querySelectorAll<HTMLButtonElement>('button').forEach(b => {
        const d = b.dataset.d as Dir;
        b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); held.add(d); b.classList.add('on'); press(d); };
        b.onpointerup = b.onpointercancel = () => { held.delete(d); b.classList.remove('on'); };
      });
    },
  };

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (phase === 'ready' && ['Space', 'Enter'].includes(e.code)) { e.preventDefault(); start(); return; }
    if (e.code === 'KeyP' && m.slug !== 'jamo-word') { if (phase === 'play') pause(); else if (phase === 'pause') resume(); return; }
    const d = keys[e.code];
    if (!d || phase !== 'play') return;
    e.preventDefault();
    if (!e.repeat) { held.add(d); press(d); }
  });
  addEventListener('keyup', e => { const d = keys[e.code]; if (d) held.delete(d); });
  addEventListener('blur', () => { held.clear(); if (phase === 'play' && !demo) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && phase === 'play' && !demo) pause(); });
  addEventListener('contextmenu', e => { if ((e.target as HTMLElement).closest('.stage')) e.preventDefault(); });

  dialog('<div class="spin"></div><h2 id="dt">잠시만 기다려 주세요</h2>');
  try {
    const [mod] = await Promise.all([
      modules[`../games/${slug}/index.ts`]!(),
      // 캔버스에 그리는 글자는 글꼴이 먼저 있어야 한다.
      Promise.race([Promise.all([
        document.fonts.load('700 24px Poppins', '0123456789+x'),
        document.fonts.load('600 24px "Pretendard Variable"', '완벽좋아요연속단계점수개초속도한번더무지개콤보보너스레벨업정확놓침시작아쉬워빠름'),
      ]), new Promise(r => setTimeout(r, 1500))]),
    ]);
    inst = await mod.default(ctx);
  } catch (err) {
    console.error(err);
    dialog(`<h2 id="dt">게임을 불러오지 못했어요</h2><p class="how">인터넷 연결을 확인한 뒤 다시 시도해 주세요.</p>
      <div class="acts"><a class="btn secondary" href="/">홈으로 가기</a><button class="btn primary" id="retry">다시 시도</button></div>`);
    $('retry').onclick = () => location.reload();
    return;
  }
  closeDialog();
  (window as unknown as Record<string, unknown>).__gb = { ctx, get phase() { return phase; }, get inst() { return inst; }, start, over: ctx.over, pause, resume };
  if (demo) start(); else ready();

  function ready() {
    phase = 'ready';
    const g = m.gesture, motion = g === 'swipe' || g === 'draw' || g === 'drag' ? 'g-swipe' : 'g-tap';
    const r = document.createElement('div'); r.className = 'ready'; r.id = 'ready';
    r.innerHTML = `<div class="dialog" role="dialog" aria-labelledby="dt"><div class="gesture ${motion}">${icon(GICON[g === 'keys' && matchMedia('(hover: none)').matches ? 'move' : g], 48)}</div><h2 id="dt">${m.title}</h2><p class="how">${m.how}</p>
      ${m.keys ? `<p class="keys">${icon('keyboard', 16)}${m.keys}</p>` : ''}<div class="acts"><button class="btn primary">시작하기</button></div></div>`;
    r.onclick = start; stage.append(r);
    r.querySelector('button')!.focus({ preventScroll: true });
  }
  function start() {
    if (phase !== 'ready' && phase !== 'load') return;
    document.getElementById('ready')?.remove();
    (document.activeElement as HTMLElement | null)?.blur();
    sfx.unlock(); if (!demo) recordPlay(slug);
    phase = 'play'; inst!.start();
  }
  function pause() {
    phase = 'pause'; held.clear(); inst!.pause(); sfx.stopMusic();
    const d = dialog(`<h2 id="dt">잠깐 멈췄어요</h2><p class="how">준비되면 이어서 해요</p>
      <div class="acts"><button class="btn secondary" id="re">처음부터</button><button class="btn primary" id="go">이어 하기</button></div>
      <div class="acts" style="margin-top:8px"><a class="btn secondary" href="/">다른 게임 고르기</a></div>`);
    d.querySelector<HTMLElement>('#go')!.onclick = resume;
    d.querySelector<HTMLElement>('#re')!.onclick = restart;
  }
  function resume() { closeDialog(); sfx.unlock(); phase = 'play'; inst!.resume(); sfx.resumeMusic(); }
  function restart() {
    closeDialog(); held.clear(); $('float').innerHTML = ''; sfx.stopMusic(); ctx.setScore(0);
    phase = 'play'; inst!.restart(); inst!.start();
  }
  function over(info: OverInfo) {
    if (phase === 'over') return;
    phase = 'over'; held.clear(); sfx.stopMusic();
    if (info.win) sfx.win(); else sfx.lose();
    const s = Math.floor(ctx.score), prev = best(slug), isBest = s > prev;
    if (isBest && !demo) { save(`best:${slug}`, s); $('best').textContent = s.toLocaleString(); }
    if (bare) { setTimeout(restart, 500); return; }
    const others = GAMES.filter(g => g.slug !== slug && g.category === m.category).concat(GAMES.filter(g => g.slug !== slug && g.category !== m.category));
    const off = Math.floor(Math.random() * 3), rec = others.slice(off, off + 3);
    const d = dialog(`<h2 id="dt">${info.title ?? (info.win ? '성공했어요' : '게임이 끝났어요')}</h2>
      ${info.desc ? `<p class="how">${info.desc}</p>` : ''}
      <p class="big num">${s.toLocaleString()}${m.unit ? `<small>${m.unit}</small>` : ''}</p>
      <p class="bestline ${isBest ? 'new' : ''}">${isBest ? '최고 기록을 새로 썼어요' : `최고 기록 ${prev.toLocaleString()}${m.unit ?? ''}`}</p>
      <div class="acts"><a class="btn secondary" href="/">다른 게임</a><button class="btn primary" id="again">${info.primary ?? '다시 하기'}</button></div>
      <div class="more"><h3>이런 게임은 어때요?</h3><ul>${rec.map(g => `<li><a href="/play/${g.slug}/"><img src="/thumbs/${g.slug}.webp" alt=""><span>${g.title}</span></a></li>`).join('')}</ul></div>`);
    d.querySelector<HTMLElement>('#again')!.onclick = () => { sfx.unlock(); restart(); };
  }
}
