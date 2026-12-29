// 자동 플레이를 처음부터 끝까지 빠르게 돌려 난이도 흐름을 잰다. node scripts/sim.mjs slug,slug [번] [최대 초] [base]
import { chromium } from 'playwright';
const slugs = process.argv[2].split(','), N = +(process.argv[3] ?? 3), MAX = +(process.argv[4] ?? 400), base = process.argv[5] ?? 'http://localhost:5173';
const SHOW = { 'own-fire': 's.round', 'copy-hero': 's.folder+1', 'sound-brawl': 's.ep+1', 'tilt-duel': 's.n+1', 'scatter-bot': 's.round', 'melt-dash': 's.day+1', 'rewind-road': 's.stage+1', 'magnet-rush': 's.best', 'tiny-rush': 'Math.round(-s.z)', 'blanket-hills': 's.lv' };
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
const jobs = slugs.flatMap(s => Array.from({ length: N }, (_, i) => [s, i])), out = {};
await Promise.all(Array.from({ length: 6 }, async () => { for (let j; (j = jobs.shift());) {
  const c = await b.newContext({ viewport: { width: 640, height: 400 } }), p = await c.newPage(), er = []; p.on('pageerror', e => er.push(String(e).slice(0, 160)));
  await p.goto(`${base}/play/${j[0]}/`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__gb?.phase === 'ready', null, { timeout: 30000 }); await p.click('#ready button'); await p.waitForTimeout(150);
  const r = await p.evaluate(async ([max, show]) => { const g = window.__gb, s = window.__scene(), f = new Function('s', `return ${show}`); g.ctx.demo = true; if (s.renderer) s.renderer = { render() {}, domElement: s.renderer.domElement }; else { s.draw = () => {}; s.text = () => {}; } const log = []; let t = 0, last; while (t < max && g.phase !== 'over') { if (g.phase === 'choose') { document.querySelector('.choices button')?.click(); await new Promise(r => setTimeout(r, 30)); continue; } for (let i = 0; i < 120 && g.phase === 'play'; i++) { s.step(1 / 60 + 1e-9); t += 1 / 60; } const v = f(s); if (v !== last) { last = v; log.push(`${v}@${t.toFixed(0)}`); } await new Promise(r => setTimeout(r)); } return { t: Math.round(t), at: f(s), score: Math.round(g.ctx.score), end: g.phase, title: document.querySelector('.dialog h2')?.textContent ?? '', log }; }, [MAX, SHOW[j[0]] ?? '0']);
  (out[j[0]] ??= []).push(r); if (er.length) console.log('ERR', j[0], er[0]); await c.close();
} })); await b.close();
for (const s of slugs) for (const r of out[s]) console.log(s.padEnd(14), `도달 ${r.at}`.padEnd(9), `${r.t}초`.padEnd(6), `점수 ${r.score}`.padEnd(12), r.end, r.title, s === 'tiny-rush' ? '' : r.log.slice(-13).join(' '));
