import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { strokeData } from './scripts/strokes/plugin';

// base './' để app chạy được ở đường dẫn con của GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [
    // Dữ liệu nét chữ (strokes/) được chép vào app trước khi PWA lập danh sách lưu offline.
    strokeData(),
    VitePWA({
      // 'prompt': có bản mới thì hỏi người học, không tự tải lại giữa bài.
      registerType: 'prompt',
      // Biểu tượng đã nằm trong globPatterns nên không thêm lần nữa.
      includeManifestIcons: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json,TXT}'],
      },
      manifest: {
        name: 'Trúc Hán',
        short_name: 'Trúc Hán',
        description: 'Trúc Hán: học tiếng Trung cho người Việt',
        lang: 'vi',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#FFFDF8',
        theme_color: '#FFFDF8',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
});
