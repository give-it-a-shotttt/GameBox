// 개발용: 자동 시연을 여러 게임에서 동시에 돌려 화면을 한 장으로 모은다.
// node scripts/look.mjs slug,slug [초=12] [base]
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
const slugs = process.argv[2].split(','), sec = +(process.argv[3] ?? 12), base = process.argv[4] ?? 'http://localhost:5173';
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
fs.mkdirSync('local/look', { recursive: true });
const views = [['pc', 1100, 760], ['mo', 375, 760]];
const rows = await Promise.all(slugs.map(async slug => {
  const shots = await Promise.all(views.map(async ([v, width, height]) => {
    const c = await b.newContext({ viewport: { width, height }, hasTouch: v === 'mo', isMobile: v === 'mo' }), p = await c.newPage(), errs = [];
    p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text().slice(0, 300)); }); p.on('pageerror', e => errs.push(String(e.stack ?? e).slice(0, 400)));
    await p.goto(`${base}/play/${slug}/?demo=1`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.__gb, null, { timeout: 30000 }).catch(() => errs.push('게임이 뜨지 않음'));
    const early = p.waitForTimeout(sec * 350).then(() => p.screenshot()), hist = [];
    for (let i = 0; i < sec; i++) { await p.waitForTimeout(1000); hist.push(await p.evaluate(() => `${Math.round(window.__gb?.ctx.score ?? -1)}${window.__gb?.phase === 'over' ? '!' : ''}`)); }
    const buf = [await early, await p.screenshot()]; await c.close();
    return { v, hist: hist.join(' '), errs, buf };
  }));
  for (const s of shots) console.log(`${slug} ${s.v}: ${s.hist}${s.errs.length ? '\n  ERR ' + [...new Set(s.errs)].join('\n  ') : ''}`);
  const H = 500, im = await Promise.all(shots.flatMap(s => s.buf).map(x => sharp(x).resize({ height: H }).toBuffer({ resolveWithObject: true })));
  let x = 0; const comp = im.map(i => { const o = { input: i.data, left: x, top: 0 }; x += i.info.width + 8; return o; });
  await sharp({ create: { width: x, height: H, channels: 3, background: '#888' } }).composite(comp).png().toFile(`local/look/${slug}.png`);
}));
await b.close();
