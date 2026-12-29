// 실제 플레이 화면으로 썸네일, 미리보기, 추천 그림, 공유 그림을 만든다.
// node scripts/shots.mjs [slug,slug] [base]   (개발 서버가 켜져 있어야 한다)
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
const base = process.argv[3] ?? 'http://localhost:5173';
// 2D 세로 게임: [가로, 세로, 잘라 낼 높이 위치 0~1, 기다릴 초]. 없으면 800×600 그대로
const TALL = { 'star-merge': [720, 1000, .92, 11], 'block-garden': [720, 1060, .22, 8], 'jewel-trio': [720, 930, .55, 4], 'cloud-bunny': [720, 1060, .35, 5], 'brick-wave': [720, 1040, .02, 5], 'paint-sort': [720, 940, .45, 5], 'spin-target': [720, 1000, .25, 7], 'double-tile': [720, 900, .6, 2], 'veggie-slash': [720, 900, .5, 9], 'mushroom-guard': [720, 880, .25, 7], 'cloud-bakery': [720, 840, .4, 5], 'light-path': [720, 940, .55, 4], 'rope-monkey': [720, 900, .35, 5], 'fox-line': [720, 920, .55, 3.5], 'meteor-hunter': [720, 1000, .7, 6], 'snack-bar': [720, 940, .42, 8], 'jamo-word': [720, 700, .1, 2.6], 'beat-bean': [720, 1000, .93, 6] };
const WAIT = { 'moon-survivor': 7, 'tail-link': 5, 'sky-tower': 9, 'one-parking': 3, 'mini-golf': 2.2, 'spiral-drop': 4, 'hungry-hole': 6, 'toy-circuit': 5.5, 'neon-slope': 7, 'roof-runner': 9, 'duck-crossing': 6, 'paper-plane': 7 };
const HERO = ['moon-survivor', 'toy-circuit', 'star-merge', 'hungry-hole'];
const src = fs.readFileSync('src/core/catalog.ts', 'utf8'), all = [...src.matchAll(/slug: '([a-z-]+)'/g)].map(m => m[1]);
const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2].split(',') : null, list = only ?? all;
for (const d of ['thumbs', 'previews', 'hero', 'og']) fs.mkdirSync(`public/${d}`, { recursive: true });
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
async function open(slug, width, height, dpr) {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor: dpr }), p = await c.newPage();
  await p.goto(`${base}/play/${slug}/?demo=1&bare=1`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__gb?.phase === 'play', null, { timeout: 40000 }); return { c, p };
}
async function one(slug) {
  const t = TALL[slug], w = t ? 640 : 800, h = t ? Math.round(640 * t[1] / t[0]) : 600, ch = w * 3 / 4, y = t ? Math.round((h - ch) * t[2]) : 0, clip = { x: 0, y: Math.max(0, y), width: w, height: ch };
  const { c, p } = await open(slug, w, Math.max(h, ch), 1.5); await p.waitForTimeout((t ? t[3] : WAIT[slug] ?? 6) * 1000);
  const fr = []; for (let i = 0; i < 12; i++) { const s = Date.now(); fr.push(await p.screenshot({ clip, type: 'jpeg', quality: 92 })); await p.waitForTimeout(Math.max(0, 150 - (Date.now() - s))); } await c.close();
  const best = fr.reduce((a, x) => (x.length > a.length ? x : a)); // 그림이 가장 풍성한 장면
  await sharp(best).resize(640, 480).webp({ quality: 80 }).toFile(`public/thumbs/${slug}.webp`); await sharp(best).resize(800, 420, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(`public/og/${slug}.jpg`);
  const cells = await Promise.all(fr.map(f => sharp(f).resize(360, 270).toBuffer()));
  await sharp({ create: { width: 360, height: 270 * 12, channels: 3, background: '#fff' } }).composite(cells.map((input, i) => ({ input, left: 0, top: i * 270 }))).webp({ quality: 58 }).toFile(`public/previews/${slug}.webp`);
}
async function hero(slug) { const { c, p } = await open(slug, 960, 540, 1.5); await p.waitForTimeout((TALL[slug]?.[3] ?? WAIT[slug] ?? 6) * 1000); await sharp(await p.screenshot()).resize(1280).webp({ quality: 80 }).toFile(`public/hero/${slug}.webp`); await c.close(); }
const jobs = [...list.map(s => () => one(s)), ...HERO.filter(s => !only || only.includes(s)).map(s => () => hero(s))], bad = [];
await Promise.all(Array.from({ length: 6 }, async () => { for (let j; (j = jobs.shift());) await j().catch(e => bad.push(String(e).slice(0, 200))); }));
if (!only) {
  const pick = ['star-merge', 'toy-circuit', 'cloud-bunny', 'hungry-hole', 'jewel-trio', 'roof-runner'], im = await Promise.all(pick.map(s => sharp(`public/thumbs/${s}.webp`).resize(400, 315, { fit: 'cover' }).toBuffer()));
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#fff' } }).composite(im.map((input, i) => ({ input, left: (i % 3) * 400, top: Math.floor(i / 3) * 315 }))).jpeg({ quality: 84 }).toFile('public/og/home.jpg');
  await sharp('public/favicon.svg', { density: 500 }).resize(180, 180).flatten({ background: '#466ed0' }).png().toFile('public/apple-touch-icon.png');
}
await b.close(); console.log(list.length - bad.length, '완료', bad.length ? bad : ''); if (bad.length) process.exitCode = 1;
