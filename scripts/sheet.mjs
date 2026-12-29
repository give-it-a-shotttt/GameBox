// 여러 게임의 look 화면을 한 장으로 묶는다: node scripts/sheet.mjs slug,slug
import sharp from 'sharp';
const s = process.argv[2].split(','), W = 1500; let y = 0; const parts = [];
for (const k of s) { const b = await sharp(`local/look/${k}.png`).resize({ width: W }).toBuffer({ resolveWithObject: true }); parts.push({ input: b.data, left: 0, top: y }); y += b.info.height + 8; }
await sharp({ create: { width: W, height: y, channels: 3, background: '#fff' } }).composite(parts).png().toFile('local/look/_sheet.png'); console.log(W, y);
