// 블렌더 그림 → 도트: 축소, 날카롭게, 깊이 차이로 안쪽 선, 외곽선, 색 줄이기, 여백을 잘라 한 장에 모으기
import sharp from 'sharp'; import fs from 'node:fs';
const [dir, out, ...names] = process.argv.slice(2);
const OPT = { colours: 56, line: [16, 14, 34], inner: 0.42, thr: 0.11, sharp: 0.55, sat: 1.12, con: 1.06, sel: 0.3 };
for (const arg of names) {
  const n = arg.split(':')[0], o2 = arg.slice(n.length + 1), o = { ...OPT, ...(o2 ? JSON.parse(o2.replaceAll("'", '"')) : {}) }, J = JSON.parse(fs.readFileSync(`${dir}/${n}.json`, 'utf8')), { cols, rows, cw, ch, k, unit } = J, W = cols * cw, H = rows * ch;
  const src = await sharp(`${dir}/${n}.png`).ensureAlpha().raw().toBuffer(), z = await sharp(`${dir}/${n}.z.png`).toColourspace('rgb16').raw({ depth: 'ushort' }).toBuffer({ resolveWithObject: true });
  const zb = new Uint16Array(z.data.buffer, z.data.byteOffset, z.data.length / 2), zc = z.info.channels, SW = W * k, a = new Float32Array(W * H), c = new Float32Array(W * H * 3), dep = new Float32Array(W * H).fill(99);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let A = 0, r = 0, g = 0, b = 0, dm = []; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const p = ((y * k + j) * SW + x * k + i), q = src[p * 4 + 3] / 255; A += q; r += src[p * 4] * q; g += src[p * 4 + 1] * q; b += src[p * 4 + 2] * q; if (q > 0.5) dm.push(zb[p * zc] / 65535 * 20); } const p = y * W + x; a[p] = A / k / k; if (A) { c[p * 3] = r / A; c[p * 3 + 1] = g / A; c[p * 3 + 2] = b / A; } if (dm.length) { dm.sort((u, v) => u - v); dep[p] = dm[dm.length >> 1]; } }
  const on = (x, y, cx, cy) => x >= cx && y >= cy && x < cx + cw && y < cy + ch && a[y * W + x] > 0.46, D = Buffer.alloc(W * H * 4), N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const p = y * W + x, cx = x - (x % cw), cy = y - (y % ch), i = p * 4;
    if (on(x, y, cx, cy)) {
      let near = 0; for (const [dx, dy] of N4) if (on(x + dx, y + dy, cx, cy) && dep[p] - dep[p + dx + dy * W] > o.thr) near++;
      let edge = 0; for (const [dx, dy] of N4) if (!on(x + dx, y + dy, cx, cy)) edge = 1;
      const v = [0, 1, 2].map(q => { let s = 0, m = 0; for (const [dx, dy] of N4) if (on(x + dx, y + dy, cx, cy)) { s += c[(p + dx + dy * W) * 3 + q]; m++; } const e = c[p * 3 + q]; return e + (m ? (e - s / m) * o.sharp : 0); }), l = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11;
      for (let q = 0; q < 3; q++) { let e = l + (v[q] - l) * o.sat; e = (e - 110) * o.con + 110; if (near) e = e * o.inner + o.line[q] * (1 - o.inner) * 0.7; D[i + q] = Math.max(0, Math.min(255, Math.round(e))); } D[i + 3] = 255;
    } else { let m = 0, s = [0, 0, 0]; for (const [dx, dy] of N4) if (on(x + dx, y + dy, cx, cy)) { m++; for (let q = 0; q < 3; q++) s[q] += c[(p + dx + dy * W) * 3 + q]; } if (m && !o.noline) { for (let q = 0; q < 3; q++) D[i + q] = Math.round(o.line[q] * (1 - o.sel) + (s[q] / m) * o.sel * 0.55); D[i + 3] = 255; } }
  }
  // 칸마다 여백을 자르고 선반 채우기로 한 장에 모은다. 같은 그림은 한 번만 넣는다.
  const bad = [], fr = [], seen = new Map();
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const nm = J.names[j]?.[i]; if (!nm) continue; let x0 = cw, y0 = ch, x1 = -1, y1 = -1; for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (D[((j * ch + y) * W + i * cw + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x1 < 0) { fr.push({ nm, w: 0, h: 0 }); continue; } if (x0 === 0 || y0 === 0 || x1 === cw - 1 || y1 === ch - 1) bad.push(nm); const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) D.copy(b, y * w * 4, ((j * ch + y0 + y) * W + i * cw + x0) * 4, ((j * ch + y0 + y) * W + i * cw + x0 + w) * 4); const key = w + ':' + b.toString('base64'); fr.push({ nm, w, h, b, ox: x0 - cw / 2, oy: y0 - (ch - (J.foot ?? 6)), dup: seen.get(key) }); if (!seen.has(key)) seen.set(key, fr.length - 1); }
  const list = fr.filter(f => f.b && f.dup === undefined).sort((p, q) => q.h - p.h), area = list.reduce((s, f) => s + (f.w + 1) * (f.h + 1), 0), AW = Math.max(...list.map(f => f.w + 1), Math.ceil(Math.sqrt(area) * 1.12)); let x = 0, y = 0, rh = 0; for (const f of list) { if (x + f.w + 1 > AW) { x = 0; y += rh; rh = 0; } f.x = x; f.y = y; x += f.w + 1; rh = Math.max(rh, f.h + 1); } const AH = y + rh, atl = Buffer.alloc(AW * AH * 4);
  for (const f of list) for (let q = 0; q < f.h; q++) f.b.copy(atl, ((f.y + q) * AW + f.x) * 4, q * f.w * 4, (q + 1) * f.w * 4);
  const info = await sharp(atl, { raw: { width: AW, height: AH, channels: 4 } }).png({ palette: true, colours: o.colours, dither: 0, compressionLevel: 9, effort: 10 }).toFile(`${out}/${n}.png`), meta = {}; for (const f of fr) { const s = f.dup !== undefined ? fr[f.dup] : f; meta[f.nm] = f.w ? [s.x, s.y, f.w, f.h, f.ox, f.oy] : [0, 0, 0, 0, 0, 0]; }
  fs.writeFileSync(`${out}/${n}.json`, JSON.stringify(meta)); console.log(n, bad.length ? `칸을 벗어남: ${bad.join(' ')}` : '', `${AW}×${AH}`, `${fr.length}장`, Math.round(info.size / 1024) + 'KB');
}
