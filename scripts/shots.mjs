// 실제 플레이 화면으로 썸네일, 미리보기, 추천 그림, 공유 그림을 만든다.
// node scripts/shots.mjs [slug,slug] [base]   (개발 서버가 켜져 있어야 한다)
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
const base = process.argv[3] ?? 'http://localhost:5173';
// 2D 세로 게임: [가로, 세로, 잘라 낼 높이 위치 0~1, 기다릴 초]. 없으면 800×600 그대로
const TALL = { 'sound-brawl': [325, 440, .8, 4.2], 'star-merge': [720, 1000, .92, 11], 'block-garden': [720, 1060, .22, 8], 'jewel-trio': [720, 930, .55, 4], 'cloud-bunny': [720, 1060, .35, 5], 'brick-wave': [720, 1040, .02, 5], 'paint-sort': [720, 940, .45, 5], 'spin-target': [720, 1000, .25, 7], 'double-tile': [720, 900, .6, 2], 'veggie-slash': [720, 900, .5, 9], 'mushroom-guard': [720, 880, .25, 7], 'cloud-bakery': [720, 840, .4, 5], 'light-path': [720, 940, .55, 4], 'rope-monkey': [720, 900, .35, 5], 'fox-line': [720, 920, .55, 3.5], 'meteor-hunter': [720, 1000, .7, 6], 'snack-bar': [720, 940, .42, 8], 'jamo-word': [720, 700, .1, 2.6], 'beat-bean': [720, 1000, .93, 6] };
const WAIT = { 'soul-hunter': 6, 'flame-hoops': 3, 'scrap-squad': 7, 'penguin-bombers': 1.5, 'tiny-rush': 6, 'magnet-rush': 7, 'scatter-bot': 7, 'melt-dash': 1.5, 'own-fire': 11, 'rewind-road': 5.5, 'copy-hero': 4, 'blanket-hills': 3, 'sound-brawl': 4.2, 'tilt-duel': 3.4, 'moon-survivor': 7, 'tail-link': 5, 'sky-tower': 9, 'one-parking': 3, 'mini-golf': 2.2, 'spiral-drop': 4, 'hungry-hole': 6, 'toy-circuit': 5.5, 'neon-slope': 7, 'roof-runner': 9, 'duck-crossing': 6, 'paper-plane': 7 };
// 규칙이 잘 보이는 순간을 기다린다
// 찍기 전에 규칙이 잘 보이는 판으로 옮긴다
const PREP = { 'penguin-bombers': "async s => { s.run.s = 12; s.run.pow[0].range = 44; s.ready = false; await s.level(); }" };
const WHEN = { 'soul-hunter': "s => s.bo.flash > .08 && s.bo.clip === 0", 'flame-hoops': "s => { const h = s.ball.h, k = s.ps[1]; if (s.play && s.ball.st === 'held' && h && !h.team && h !== k && !h.act && !k.act && h.x > 560 && k.x > 725 && k.x < 850) { k.cutT = 1; s.pass(h, k); } return k.act === 'dunk' && h === k && k.t > .4 && k.t < .6 && s.bigT <= 0; }", 'scrap-squad': "s => s.es.length > 1 && s.an.some(a => a.t > .12 && a.t < .28)", 'penguin-bombers': "s => s.bigT <= 0 && s.an.some(a => a.t > .1 && a.t < .24) && s.es.length > 2", 'rewind-road': "s => { s.hp = 3; if (s.flow <= 0 && s.cars.some(c => c.st === 'car' && c.s - s.s < 74 && c.s - s.s > 46)) { s.tape = 1; s.play(); } return s.stage === 0 && s.cars.some(c => c.st === 'boom' && c.s - s.s < 24 && c.s - s.s > 5); }", 'melt-dash': "s => s.v > 9 && Math.abs(s.x) < 26 && Math.abs(s.z) < 22 && s.guests.some(g => Math.hypot(g.x - s.x, g.z - s.z) < 17 && Math.hypot(g.x - s.x, g.z - s.z) > 7)", 'own-fire': "s => s.phase === 'hero' && s.pt > 2.2 && s.pt < 5", 'sound-brawl': "s => s.inv <= 0 && s.fs.length > 0 && s.bangs.some(b => b.s.length > 1 && b.z > 38 && b.t < .34 && b.t > .2 && Math.abs(b.x - s.x) > 40 && Math.abs(b.x - s.x) < 120)", 'tiny-rush': "s => s.gates.some(g => g.k === 'block' && g.done && Math.abs(g.z - s.z) < 6)" };
const HERO = ['soul-hunter', 'scrap-squad', 'penguin-bombers', 'flame-hoops', 'rewind-road', 'sound-brawl', 'blanket-hills', 'own-fire'];
const src = fs.readFileSync('src/core/catalog.ts', 'utf8'), all = [...src.matchAll(/slug: '([a-z-]+)'/g)].map(m => m[1]);
const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null, list = only ?? all;
for (const d of ['thumbs', 'previews', 'hero', 'og']) fs.mkdirSync(`public/${d}`, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
async function open(slug, width, height, dpr) {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: dpr }), p = await c.newPage();
  await p.goto(`${base}/play/${slug}/?demo=1&bare=1`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__gb?.phase === 'play', null, { timeout: 40000 }); await p.addStyleTag({ content: '.toast{display:none!important}' }); if (PREP[slug]) await p.evaluate(`(${PREP[slug]})(window.__scene())`); return { c, p };
}
async function moment(p, slug, sec) {
  await p.waitForTimeout(sec * 1000); if (WHEN[slug]) await p.waitForFunction(`(${WHEN[slug]})(window.__scene()) && (window.__scene().step = () => {}, true)`, null, { timeout: 40000, polling: 'raf' }).catch(() => {});
}
async function one(slug) {
  const t = TALL[slug], w = t ? 640 : 800, h = t ? Math.round(640 * t[1] / t[0]) : 600, ch = w * 3 / 4, y = t ? Math.round((h - ch) * t[2]) : 0, clip = { x: 0, y: Math.max(0, y), width: w, height: ch };
  const { c, p } = await open(slug, w, Math.max(h, ch), 1.5); await moment(p, slug, t ? t[3] : WAIT[slug] ?? 6);
  const still = WHEN[slug] && await p.screenshot({ clip, type: 'jpeg', quality: 92 }); await p.evaluate(() => { const s = window.__scene?.(); if (s && Object.hasOwn(s, 'step')) delete s.step; });
  const fr = []; for (let i = 0; i < 12; i++) { const s = Date.now(); fr.push(await p.screenshot({ clip, type: 'jpeg', quality: 92 })); await p.waitForTimeout(Math.max(0, 150 - (Date.now() - s))); } await c.close();
  const best = still ? still : fr.reduce((a, x) => (x.length > a.length ? x : a)); // 그림이 가장 풍성한 장면
  await sharp(best).resize(640, 480).webp({ quality: 80 }).toFile(`public/thumbs/${slug}.webp`); await sharp(best).resize(800, 420, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(`public/og/${slug}.jpg`);
  const cells = await Promise.all(fr.map(f => sharp(f).resize(360, 270).toBuffer()));
  await sharp({ create: { width: 360, height: 270 * 12, channels: 3, background: '#fff' } }).composite(cells.map((input, i) => ({ input, left: 0, top: i * 270 }))).webp({ quality: 58 }).toFile(`public/previews/${slug}.webp`);
}
async function hero(slug) { const { c, p } = await open(slug, 960, 540, 1.5); await moment(p, slug, TALL[slug]?.[3] ?? WAIT[slug] ?? 6); await sharp(await p.screenshot()).resize(1280).webp({ quality: 80 }).toFile(`public/hero/${slug}.webp`); await c.close(); }
const jobs = [...list.map(s => () => one(s)), ...HERO.filter(s => !only || only.includes(s)).map(s => () => hero(s))], bad = [];
await Promise.all(Array.from({ length: 6 }, async () => { for (let j; (j = jobs.shift());) await j().catch(e => bad.push(String(e).slice(0, 200))); }));
if (!only) {
  const pick = ['soul-hunter', 'scrap-squad', 'penguin-bombers', 'flame-hoops', 'rewind-road', 'blanket-hills'], im = await Promise.all(pick.map(s => sharp(`public/thumbs/${s}.webp`).resize(400, 315, { fit: 'cover' }).toBuffer()));
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#fff' } }).composite(im.map((input, i) => ({ input, left: (i % 3) * 400, top: Math.floor(i / 3) * 315 }))).jpeg({ quality: 84 }).toFile('public/og/home.jpg');
  await sharp('public/favicon.svg', { density: 500 }).resize(180, 180).flatten({ background: '#466ed0' }).png().toFile('public/apple-touch-icon.png');
}
await b.close(); console.log(list.length - bad.length, '완료', bad.length ? bad : ''); if (bad.length) process.exitCode = 1;
