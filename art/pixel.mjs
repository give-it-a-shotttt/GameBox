// 낮은 해상도로 찍은 그림을 도트로 만든다: 반투명 제거 → 외곽선 → 색 수 줄이기
import sharp from 'sharp';
const [from, to] = process.argv.slice(2);
for (const [n, col] of [['fighters', 64], ['walkers', 40], ['dragon', 32]]) {
  const { data: d, info: { width: w, height: h } } = await sharp(`${from}/${n}.png`).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), o = Buffer.alloc(d.length);
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 110;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (on(x, y)) { for (let k = 0; k < 3; k++) o[i + k] = Math.min(255, Math.round(d[i + k] / 18) * 18); o[i + 3] = 255; } else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) { o[i] = 29; o[i + 1] = 31; o[i + 2] = 56; o[i + 3] = 255; } }
  const r = await sharp(o, { raw: { width: w, height: h, channels: 4 } }).png({ palette: true, colours: col, dither: 0, compressionLevel: 9 }).toFile(`${to}/${n}.png`); console.log(n, `${w}×${h}`, Math.round(r.size / 1024) + 'KB');
}
