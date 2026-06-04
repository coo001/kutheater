// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// 배포 시 실제 도메인으로 교체 (sitemap/SEO용)
const SITE = 'https://ku-theater.netlify.app';

export default defineConfig({
  site: SITE,
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
    // /admin SPA의 .tsx를 Preact로 변환 (통합 없이 클라이언트 라이브러리로 사용)
    esbuild: { jsx: 'automatic', jsxImportSource: 'preact' },
  },
});
