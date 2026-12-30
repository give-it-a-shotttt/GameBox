// 빌드 결과의 첫 다운로드 용량을 gzip 기준으로 검사한다.
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
const D = 'dist', KB = 1024, cache = new Map();
const size = f => { if (!cache.has(f)) { const b = fs.readFileSync(path.join(D, f)); cache.set(f, /\.(js|css|html|svg)$/.test(f) ? gzipSync(b).length : b.length); } return cache.get(f); };
const man = JSON.parse(fs.readFileSync(`${D}/.vite/manifest.json`, 'utf8'));
const files = (key, seen = new Set()) => { const m = man[key]; if (!m || seen.has(key)) return seen; seen.add(key); (m.imports ?? []).forEach(k => files(k, seen)); return seen; };
const js = keys => [...keys].reduce((s, k) => s + size(man[k].file), 0);
// 단계마다 따로 받는 그림(boss1, boss2 …)은 가장 큰 단계 하나만 센다. 처음에는 한 단계치만 받기 때문이다.
const STAGE = /\/(pb_boss|pb_g|sq_[bmf]|boss|ground|court(?=\d))\d+([ab]?)-/;
const art = keys => { const g = new Map(); let n = 0; for (const f of new Set([...keys].flatMap(k => man[k].assets ?? []))) { if (!/\.(glb|png|webp)$/.test(f)) continue; const m = STAGE.exec(f); if (m) g.set(m[1] + m[2], Math.max(g.get(m[1] + m[2]) ?? 0, size(f))); else n += size(f); } return [...g.values()].reduce((s, v) => s + v, n); };
const css = keys => [...new Set([...keys].flatMap(k => man[k].css ?? []))].reduce((s, f) => s + size(f), 0);
const err = [], home = files('index.html'), homeJs = js(home);
if (homeJs > 150 * KB) err.push(`홈 JS ${(homeJs / KB).toFixed(0)}KB > 150KB`);
for (const k of home) if (/phaser|three/i.test(k + man[k].file)) err.push(`홈이 게임 엔진을 불러옴: ${man[k].file}`);
const shell = files('play.html'), rows = [];
for (const k of Object.keys(man).filter(k => /^src\/games\/[^/]+\/index\.ts$/.test(k))) { const all = files(k, new Set(shell)); const t = js(all) + css(all) + art(all); rows.push([k.split('/')[2], t]); if (t > 2048 * KB) err.push(`${k} ${(t / KB).toFixed(0)}KB > 2MB`); }
if (rows.length !== 44) err.push(`게임 ${rows.length}개만 빌드됨`);
for (const [s] of rows) if (!fs.existsSync(`${D}/play/${s}/index.html`)) err.push(`${s} 페이지 없음`);
rows.sort((a, b) => b[1] - a[1]);
console.log(`홈 JS ${(homeJs / KB).toFixed(1)}KB, CSS ${(css(home) / KB).toFixed(1)}KB (gzip)`);
console.log(`게임 코드와 그림 ${rows.length}개: 가장 큼 ${rows[0][0]} ${(rows[0][1] / KB).toFixed(0)}KB, 가장 작음 ${rows.at(-1)[0]} ${(rows.at(-1)[1] / KB).toFixed(0)}KB (gzip, 글꼴 제외)`);
fs.rmSync(`${D}/.vite`, { recursive: true, force: true });
if (err.length) { console.error(err.join('\n')); process.exit(1); }
