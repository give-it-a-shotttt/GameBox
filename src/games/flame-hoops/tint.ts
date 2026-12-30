/** 자홍색으로 그린 유니폼을 팀 색으로 바꾼 그림을 만든다 */
export function tint(img: HTMLImageElement, hex: string): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), p = d.data, [R, G, B] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number], L = (R * 0.3 + G * 0.59 + B * 0.11) / 255;
  for (let i = 0; i < p.length; i += 4) { const r = p[i]!, gr = p[i + 1]!, b = p[i + 2]!; if (p[i + 3]! && r - gr > 24 && b - gr > 24 && Math.abs(r - b) < Math.max(70, r * 0.45)) { const v = Math.max(r, b) / 215, s = gr / Math.max(r, b, 1), k = Math.min(1.25, v) * (0.86 + 0.14 / Math.max(0.35, L)); p[i] = Math.min(255, R * k + s * 60); p[i + 1] = Math.min(255, G * k + s * 60); p[i + 2] = Math.min(255, B * k + s * 60); } }
  g.putImageData(d, 0, 0); return c;
}
