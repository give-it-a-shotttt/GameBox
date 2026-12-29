import { defineConfig, type Plugin } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { GAMES } from './src/core/catalog.ts';

// 공유용 그림은 전체 주소가 필요하다. Vercel이 빌드 때 운영 주소를 알려 준다.
const SITE = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '';

/** 개발 서버: /play/<slug>/ 를 play.html 로 연결. 빌드: 게임마다 정적 HTML 생성. */
function gamePages(): Plugin {
  const rewrite = (req: { url?: string }, _res: unknown, next: () => void) => {
    if (req.url && /^\/play\/[a-z0-9-]+\/?(\?.*)?$/.test(req.url)) req.url = '/play.html' + (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '');
    next();
  };
  return {
    name: 'game-pages',
    transformIndexHtml: html => html.replaceAll('__SITE__', SITE),
    configureServer(s) { s.middlewares.use(rewrite); },
    closeBundle() {
      const src = path.resolve('dist/play.html');
      if (!fs.existsSync(src)) return;
      const html = fs.readFileSync(src, 'utf8');
      for (const g of GAMES) {
        const dir = path.resolve('dist/play', g.slug);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), html
          .replaceAll('__TITLE__', `${g.title} | GameBox`)
          .replaceAll('__DESC__', g.tagline)
          .replaceAll('__IMAGE__', `/og/${g.slug}.jpg`));
      }
      fs.rmSync(src);
    },
  };
}

export default defineConfig({
  plugins: [gamePages()],
  build: { manifest: true,
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
    rolldownOptions: { input: { home: 'index.html', play: 'play.html', notfound: '404.html' } },
  },
});
