// 30개 게임을 실제 마우스, 터치, 키보드 입력으로 열고, 하고, 멈추고, 끝내고, 다시 한다.
// node scripts/e2e.mjs [pc|mobile|all] [base] [slug,slug]
import { chromium } from 'playwright';
import fs from 'node:fs';
const mode = process.argv[2] ?? 'all', base = process.argv[3] ?? 'http://localhost:4173', only = process.argv[4]?.split(',');
const list = [...fs.readFileSync('src/core/catalog.ts', 'utf8').matchAll(/slug: '([a-z-]+)'/g)].map(m => m[1]).filter(s => !only || only.includes(s));
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const VIEW = { pc: { viewport: { width: 1440, height: 900 } }, mobile: { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } };
fs.mkdirSync('local/look', { recursive: true });

/** 화면을 누르고 끄는 손. PC는 마우스, 모바일은 실제 터치 이벤트 */
async function hand(c, p, touch) {
  const cdp = touch && await c.newCDPSession(p), t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const h = touch ? { down: (x, y) => t('touchStart', x, y), move: (x, y) => t('touchMove', x, y), up: () => t('touchEnd') }
    : { down: async (x, y) => { await p.mouse.move(x, y); await p.mouse.down(); }, move: (x, y) => p.mouse.move(x, y), up: () => p.mouse.up() };
  h.tap = async (x, y) => { await h.down(x, y); await sleep(30); await h.up(); };
  h.drag = async (pts, gap = 16) => { await h.down(...pts[0]); for (let i = 1; i < pts.length; i++) for (let k = 1; k <= 4; k++) { await h.move(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k / 4, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k / 4); await sleep(gap); } await h.up(); };
  return h;
}
const key = async (p, k, ms = 40) => { await p.keyboard.down(k); await sleep(ms); await p.keyboard.up(k); };
/** 게임 안 좌표(2D)를 화면 좌표로 */
const world = (p, pts) => p.evaluate(pts => { const s = window.__scene(), r = document.querySelector('#mount canvas').getBoundingClientRect(); return pts.map(([x, y]) => [r.left + (x - s.view.x) / s.view.w * r.width, r.top + (y - s.view.y) / s.view.h * r.height]); }, pts);
const scene = (p, f, a) => p.evaluate(([f, a]) => new Function('s', 'a', `return (${f})(s, a)`)(window.__scene(), a), [f.toString(), a]);
const circle = async (g, n = 40) => { const { p, h, cx, cy, w, ht, touch } = g; if (touch) await h.down(cx, cy); for (let i = 0; i < n; i++) { const a = i * 0.35, r = 0.12 + (i % 20) * 0.012; await h.move(cx + Math.cos(a) * w * r * 1.6, cy + Math.sin(a) * ht * r * 1.2); await sleep(70); if (await g.done()) break; } if (touch) await h.up(); };
const taps = (gap, n = 14) => async g => { for (let i = 0; i < n && !(await g.done()); i++) { if (g.touch || i % 2) await g.h.tap(g.cx, g.cy); else await key(g.p, 'Space'); await sleep(gap); } };
const swipe = (g, dx, dy) => g.h.drag([[g.cx, g.cy], [g.cx + dx * 90, g.cy + dy * 90]], 8);
const DIR = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }, KEY = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };
const go = (g, d) => (g.touch ? swipe(g, ...DIR[d]) : key(g.p, KEY[d]));
const PLAY = {
  'star-merge': async g => { for (let i = 0; i < 9 && !(await g.done()); i++) { const [[x, y]] = await world(g.p, [[250 + (i % 3) * 90, 500]]); await g.h.drag([[x + 20, y], [x, y]]); await sleep(620); } },
  'sky-tower': async g => { for (let i = 0; i < 400 && !(await g.done()); i++) { if (await scene(g.p, s => Math.abs(s.cur[s.axis] - s.base[s.axis]) < 1.2)) { if (g.touch) await g.h.tap(g.cx, g.cy); else await key(g.p, 'Space', 10); } await sleep(12); } },
  'hungry-hole': async g => { if (g.touch) return circle(g); for (let i = 0; i < 30 && !(await g.done()); i++) { const [x, z] = await scene(g.p, s => { const o = s.th.filter(o => o.r < s.r * 0.8).sort((a, b) => Math.hypot(a.m.position.x - s.x, a.m.position.z - s.z) - Math.hypot(b.m.position.x - s.x, b.m.position.z - s.z))[0]; return [o.m.position.x - s.x, o.m.position.z - s.z]; }); await key(g.p, Math.abs(x) > Math.abs(z) ? (x > 0 ? 'ArrowRight' : 'ArrowLeft') : (z > 0 ? 'ArrowDown' : 'ArrowUp'), 180); } },
   'spin-target': taps(450),
  'block-garden': async g => { for (let i = 0; i < 3 && !(await g.done()); i++) { const m = await scene(g.p, s => { for (const [i, q] of s.tray.entries()) if (q) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (q.s.every(([a, c]) => x + a < 8 && y + c < 8 && !s.b[(y + c) * 8 + x + a])) { const w = Math.max(...q.s.map(k => k[0])) + 1, h = Math.max(...q.s.map(k => k[1])) + 1; return [q.hx, 930, 40 + (x + w / 2) * 80, 110 + (y + h / 2) * 80 + h * 40 + 70]; } }); await g.h.drag(await world(g.p, [[m[0], m[1]], [m[2], m[3]]])); await sleep(400); } },
  'meteor-hunter': async g => { if (g.touch) return circle(g); for (let i = 0; i < 90 && !(await g.done()); i++) { const m = await scene(g.p, s => [s.es.filter(e => e.o.y > 0 && e.o.y < 760).sort((a, b) => a.hp - b.hp)[0]?.o.x ?? 360, 840]); await g.h.move(...(await world(g.p, [m]))[0]); await sleep(90); } },
  'jewel-trio': async g => { for (let i = 0; i < 6 && !(await g.done()); i++) { const m = await scene(g.p, s => { const W = 7, H = 8, k = v => v % 10, G = s.g; for (let a = 0; a < W * H; a++) for (const d of [1, W]) { const b = a + d; if (b >= W * H || (d === 1 && b % W === 0)) continue; const n = G.slice(); [n[a], n[b]] = [n[b], n[a]]; for (let i = 0; i < W * H; i++) { if (i % W < W - 2 && k(n[i]) === k(n[i + 1]) && k(n[i]) === k(n[i + 2])) return [s.xy(a), s.xy(b)].map(q => [q.x, q.y]); if (i < W * (H - 2) && k(n[i]) === k(n[i + W]) && k(n[i]) === k(n[i + 2 * W])) return [s.xy(a), s.xy(b)].map(q => [q.x, q.y]); } } }); if (m) await g.h.drag(await world(g.p, m)); await sleep(900); } },
  'paint-sort': async g => { const n = await scene(g.p, s => JSON.stringify(s.s)); const m = await scene(g.p, s => { const e = s.s.findIndex(t => !t.length), f = s.s.findIndex(t => t.length); return [f, e].map(i => [s.tubes[i].x, s.tubes[i].y]); }); for (const q of await world(g.p, m)) { await g.h.tap(...q); await sleep(350); } await sleep(700); g.moved = n !== await scene(g.p, s => JSON.stringify(s.s)); },
  'light-path': async g => { for (let i = 0; i < 90 && !g.moved; i++) { const m = await scene(g.p, s => { const c = s.L.cells.findIndex((v, i) => v !== s.L.solved[i]); return c < 0 ? null : [s.ox + (c % s.L.w) * s.s, s.oy + Math.floor(c / s.L.w) * s.s]; }); if (!m) { g.moved = true; break; } await g.h.tap(...(await world(g.p, [m]))[0]); await sleep(130); } },
  'fox-line': async g => { const m = await scene(g.p, s => s.L.path.map(i => { const q = s.xy(i); return [q.x, q.y]; })); await g.h.drag(await world(g.p, m), 18); g.moved = await scene(g.p, s => s.p.length >= s.L.path.length); },
  'jamo-word': async g => { const a = await scene(g.p, s => s.ans); const K = { ㅂ: 'KeyQ', ㅈ: 'KeyW', ㄷ: 'KeyE', ㄱ: 'KeyR', ㅅ: 'KeyT', ㅛ: 'KeyY', ㅕ: 'KeyU', ㅑ: 'KeyI', ㅁ: 'KeyA', ㄴ: 'KeyS', ㅇ: 'KeyD', ㄹ: 'KeyF', ㅎ: 'KeyG', ㅗ: 'KeyH', ㅓ: 'KeyJ', ㅏ: 'KeyK', ㅣ: 'KeyL', ㅋ: 'KeyZ', ㅌ: 'KeyX', ㅊ: 'KeyC', ㅍ: 'KeyV', ㅠ: 'KeyB', ㅜ: 'KeyN', ㅡ: 'KeyM' }; for (const j of a) { if (g.touch) await g.p.tap(`[data-k="${j}"]`); else await key(g.p, K[j]); await sleep(60); } if (g.touch) await g.p.tap('[data-k="확인"]'); else await key(g.p, 'Enter'); await sleep(2500); },
  'double-tile': async g => { for (let i = 0; i < 24 && !(await g.done()); i++) { await go(g, ['left', 'down', 'right', 'down'][i % 4]); await sleep(170); } },
  'mushroom-guard': async g => { const m = await scene(g.p, s => { const o = []; for (const c of [...s.path].slice(4)) for (const d of [1, -1, 9, -9]) { const q = c + d; if (q > 0 && q < 90 && !s.path.has(q) && !o.includes(q) && Math.abs(q % 9 - c % 9) < 2) o.push(q); } return o.slice(0, 2).map(q => [(q % 9) * 80 + 40, Math.floor(q / 9) * 80 + 80]); }); for (const q of await world(g.p, m)) { await g.h.tap(...q); await sleep(300); } g.moved = await scene(g.p, s => s.ts.length) > 0; for (let i = 0; i < 16 && !(await g.done()); i++) await sleep(500); },
  'cloud-bakery': async g => { const [q] = await world(g.p, [[360, 440]]); for (let i = 0; i < 18; i++) { await g.h.tap(...q); await sleep(60); } const n = await scene(g.p, s => s.s.own[0]); await (g.touch ? g.p.tap('[data-i="0"]') : g.p.click('[data-i="0"]')); await sleep(250); if (await scene(g.p, s => s.s.own[0]) <= n) throw new Error('가게를 살 수 없음'); },
  'snack-bar': async g => { for (let i = 0; i < 34 && !(await g.done()); i++) { const f = await scene(g.p, s => { const q = s.gs.find(k => k && !k.gone && s.stock[k.want[k.at]].n > 0); return q ? q.want[q.at] : -1; }); if (f >= 0) await g.h.tap(...(await world(g.p, [[15 + (f % 3) * 230 + 115, 548 + Math.floor(f / 3) * 188 + 94]]))[0]); await sleep(300); } },
  'veggie-slash': async g => { for (let i = 0; i < 60 && !(await g.done()); i++) { const m = await scene(g.p, s => { const v = s.vs.find(v => !v.cut && v.k !== 'chili' && v.o.y < 850); return v ? [[v.o.x - 130, v.o.y - 40], [v.o.x + 130, v.o.y + 30]] : null; }); if (m) await g.h.drag(await world(g.p, m), 6); else await sleep(120); } },
  'beat-bean': async g => { for (let i = 0; i < 300 && !(await g.done()); i++) { const l = await scene(g.p, s => { const n = s.ns.find(n => Math.abs(n.t - s.clock) < 0.07); return n ? n.l : -1; }); if (l >= 0) { if (g.touch) await g.h.tap(...(await world(g.p, [[360 + (l - 1.5) * 160, 880]]))[0]); else await key(g.p, ['KeyD', 'KeyF', 'KeyJ', 'KeyK'][l]); } await sleep(15); } },
  'rope-monkey': async g => { for (let i = 0; i < 10 && !(await g.done()); i++) { if (g.touch || i % 2) { await g.h.down(g.cx, g.cy); await sleep(650); await g.h.up(); } else await key(g.p, 'Space', 650); await sleep(250); } },
  'duck-crossing': async g => { for (let i = 0; i < 8 && !(await g.done()); i++) { await go(g, i % 4 === 3 ? 'left' : 'up'); await sleep(350); } },
  'roof-runner': async g => { for (let i = 0; i < 8; i++) { await go(g, ['left', 'up', 'right', 'down'][i % 4]); await sleep(350); } },
  'mini-golf': async g => { const q = await scene(g.p, s => [s.s.x, s.s.z, s.phase]); await g.h.drag([[g.cx, g.cy], [g.cx, g.cy + 70], [g.cx + 4, g.cy + 120]], 25); await sleep(1500); const r = await scene(g.p, s => [s.s.x, s.s.z, s.phase]); const v = JSON.stringify(q) !== JSON.stringify(r); g.moved = v; },
  'one-parking': async g => { const q = await scene(g.p, s => s.p.x); if (g.touch) { const r = await g.p.locator('#pad [data-d="up"]').boundingBox(); await g.h.down(r.x + r.width / 2, r.y + r.height / 2); await sleep(900); await g.h.up(); } else await key(g.p, 'ArrowUp', 900); g.moved = Math.abs(await scene(g.p, s => s.p.x) - q) > 0.5; },
  'toy-circuit': async g => { for (let i = 0; i < 5; i++) { if (g.touch) { const r = await g.p.locator(`#pad [data-d="${i % 2 ? 'left' : 'right'}"]`).boundingBox(); await g.h.down(r.x + r.width / 2, r.y + r.height / 2); await sleep(400); await g.h.up(); } else await key(g.p, i % 2 ? 'ArrowLeft' : 'ArrowRight', 400); await sleep(700); } },
  'spiral-drop': async g => { for (let i = 0; i < 14 && !(await g.done()); i++) { if (g.touch || i % 2) await g.h.drag([[g.cx, g.cy], [g.cx + 70, g.cy]], 12); else await key(g.p, 'ArrowRight', 200); await sleep(250); } },
  'brick-wave': async g => { for (let i = 0; i < 30 && !(await g.done()); i++) { const m = await scene(g.p, s => { const b = s.balls?.[0] ?? s.bs?.[0], o = b?.o ?? b; return o ? [o.x, 900] : [360, 900]; }); const [q] = await world(g.p, [m]); if (g.touch) await g.h.drag([[g.cx, g.cy], q], 4); else await g.h.move(...q); await sleep(120); } },
};
const res = [], jobs = (mode === 'all' ? ['pc', 'mobile'] : [mode]).flatMap(v => list.map(s => [v, s]));
async function run(v, slug) {
  const c = await b.newContext(VIEW[v]), p = await c.newPage(), er = [], f = []; p.on('console', m => m.type() === 'error' && er.push(m.text().slice(0, 160))); p.on('pageerror', e => er.push(String(e).slice(0, 200)));
  p.on('response', r => r.status() >= 400 && er.push(`${r.status()} ${r.url()}`));
  const phase = () => p.evaluate(() => window.__gb?.phase), score = () => p.evaluate(() => window.__gb.ctx.score), must = (n, ok) => { if (!ok) f.push(n); };
  const press = sel => (v === 'mobile' ? p.tap(sel) : p.click(sel));
  try {
    await p.goto(`${base}/play/${slug}/`, { waitUntil: 'domcontentloaded' }); const t0 = Date.now(); await p.waitForFunction(() => window.__gb?.phase === 'ready', null, { timeout: 30000 });
    const loaded = Date.now() - t0; await press('#ready button'); await sleep(250); must('시작', await phase() === 'play');
    const vp = VIEW[v].viewport, r = await p.locator('#mount canvas').boundingBox(), g = { p, touch: v === 'mobile', h: await hand(c, p, v === 'mobile'), cx: r.x + r.width / 2, cy: r.y + r.height * 0.55, w: r.width, ht: r.height, moved: false };
    must('화면 크기', r.width > 200 && r.height > 200 && r.x >= -1 && r.x + r.width <= vp.width + 1 && r.y + r.height <= vp.height + 1);
    const s0 = await score(); g.done = async () => { const ph = await phase(); if (ph === 'choose') { await press('.choices button'); await sleep(100); } return ph === 'over' || await score() !== s0; };
    await (PLAY[slug] ?? circle)(g); for (let i = 0; i < 12 && !g.moved && !(await g.done()); i++) await sleep(250);
    const s1 = await score(); must('점수나 진행 변화', s1 !== s0 || g.moved); await p.screenshot({ path: `local/look/e2e-${v}-${slug}.png` });
    if (await phase() === 'choose') await press('.choices button'); let early = await phase() === 'over';
    if (!early) { // 멈춤 → 이어 하기
      if (v === 'pc' && slug !== 'jamo-word') await key(p, 'KeyP'); else await press('#pse'); await sleep(150); early = await phase() === 'over';
      if (!early) { must('일시정지', await phase() === 'pause'); const a = await scene(p, s => s.t ?? s.time); await sleep(300); must('멈춘 동안 정지', a === await scene(p, s => s.t ?? s.time)); await press('#go'); await sleep(120); must('이어 하기', ['play', 'choose', 'over'].includes(await phase())); }
    }
    if (await phase() !== 'over') await p.evaluate(() => window.__gb.over({})); await p.waitForSelector('#again', { timeout: 3000 }); await sleep(100);
    const o = await p.locator('.dialog').boundingBox(); must('결과창이 화면 안', o.x >= 0 && o.x + o.width <= vp.width && o.y >= 0); if (slug === 'star-merge' || slug === 'sky-tower') await p.screenshot({ path: `local/look/e2e-over-${v}-${slug}.png` });
    await press('#again'); await sleep(500); must('다시 하기', ['play', 'choose'].includes(await phase())); must('가로 넘침', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    res.push({ v, slug, f, er, note: `${loaded}ms 점수 ${s0}→${Math.floor(s1)}${early ? ' 중간에 끝남' : ''}` });
  } catch (e) { res.push({ v, slug, f: [...f, String(e).split('\n')[0].slice(0, 200)], er, note: '' }); await p.screenshot({ path: `local/look/e2e-${v}-${slug}.png` }).catch(() => {}); }
  await c.close();
}
const T = Date.now(); await Promise.all(Array.from({ length: 6 }, async () => { for (let j; (j = jobs.shift());) await run(...j); })); await b.close();
res.sort((a, b) => a.v.localeCompare(b.v)); for (const r of res) console.log(r.f.length || r.er.length ? 'FAIL' : 'ok  ', r.v.padEnd(6), r.slug.padEnd(15), r.note, r.f.join(', '), r.er.slice(0, 2).join(' | '));
const bad = res.filter(r => r.f.length || r.er.length).length; console.log(`${res.length - bad}/${res.length} 통과, ${((Date.now() - T) / 1000).toFixed(0)}초`); if (bad) process.exitCode = 1;
