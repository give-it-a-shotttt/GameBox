// 게임마다 14초 동안 자동으로 플레이하며 점수, 초당 화면 수, 오류를 본다. node scripts/soak.mjs [pc|mobile] [base] [초] [slug]
import { chromium } from 'playwright'; import fs from 'node:fs';
const v = process.argv[2] ?? 'pc', base = process.argv[3] ?? 'http://localhost:4173', sec = +(process.argv[4] ?? 14);
const jobs = [...fs.readFileSync('src/core/catalog.ts', 'utf8').matchAll(/slug: '([a-z-]+)'/g)].map(m => m[1]).filter(s => !process.argv[5] || process.argv[5].split(',').includes(s)), out = [];
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
await Promise.all(Array.from({ length: 5 }, async () => { for (let s; (s = jobs.shift());) {
  const c = await b.newContext(v === 'pc' ? { viewport: { width: 1440, height: 900 } } : { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage(), er = []; p.on('console', m => m.type() === 'error' && er.push(m.text().slice(0, 150))); p.on('pageerror', e => er.push(String(e).slice(0, 150)));
  await p.goto(`${base}/play/${s}/?demo=1&bare=1`); await p.waitForFunction(() => window.__gb?.phase === 'play', null, { timeout: 40000 });
  const r = await p.evaluate(sec => new Promise(res => { const S = new Set(), t0 = performance.now(); let n = 0, last = t0, worst = 0; const f = t => { if (n++) worst = Math.max(worst, t - last); last = t; S.add(window.__gb.phase === 'over' ? '끝' : `${window.__gb.ctx.score} ${window.__scene().ri?.w ?? ''}`); if (t - t0 < sec * 1000) requestAnimationFrame(f); else res({ fps: n / sec, worst, n: S.size }); }; requestAnimationFrame(f); }), sec);
  out.push([s, r, er]); await c.close(); } })); await b.close();
let bad = 0; for (const [s, r, er] of out) { const f = er.length || r.n < 2; bad += f ? 1 : 0; console.log(f ? 'FAIL' : 'ok  ', v, s.padEnd(15), `${r.fps.toFixed(0)}fps 최대 ${r.worst.toFixed(0)}ms 점수 ${r.n}가지`, er.slice(0, 2).join(' | ')); } console.log(`${out.length - bad}/${out.length} 통과`); if (bad) process.exitCode = 1;
