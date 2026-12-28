import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv, type Connect, type Plugin} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import {createApp} from './server/app.ts';

/** Serves /api during `npm run dev` and `npm run preview`. On Vercel, api/index.ts does this. */
function api(): Plugin {
  const app = createApp();
  const handle: Connect.NextHandleFunction = (req, res, next) =>
    req.url?.startsWith('/api/') ? app(req as never, res as never) : next();
  return {
    name: 'mindstack-api',
    configureServer: ({middlewares}) => void middlewares.use(handle),
    configurePreviewServer: ({middlewares}) => void middlewares.use(handle),
  };
}

/** Copies the files the PDF reader loads by name while it works. See src/lib/pdf.ts. */
function pdfFiles(): Plugin {
  return {
    name: 'mindstack-pdf-files',
    apply: 'build',
    writeBundle({dir}) {
      for (const name of ['wasm', 'cmaps', 'standard_fonts']) {
        fs.cpSync(path.join(import.meta.dirname, 'node_modules/pdfjs-dist', name), path.join(dir!, 'pdfjs', name), {recursive: true});
      }
    },
  };
}

export default defineConfig(({mode}) => {
  // The API reads process.env, as it does on Vercel. Real environment variables win over .env files.
  // Unit tests set their own values.
  if (mode !== 'test') process.env = {...loadEnv(mode, import.meta.dirname, ['GEMINI_API_KEY', 'ACCESS_CODE']), ...process.env};
  return {
    plugins: [
      react(),
      tailwindcss(),
      api(),
      pdfFiles(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: 'Mindstack',
          short_name: 'Mindstack',
          description: 'Short idea cards to read instead of doomscrolling.',
          id: '/',
          start_url: '/',
          display: 'standalone',
          background_color: '#F7F5F0',
          theme_color: '#F7F5F0',
          icons: [
            {src: '/icon-192.png', sizes: '192x192', type: 'image/png'},
            {src: '/icon-512.png', sizes: '512x512', type: 'image/png'},
            {src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'},
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
          // The PDF reader is big and only useful online, so it isn't stored for offline use.
          globIgnores: ['**/pdf*', 'pdfjs/**'],
          navigateFallbackDenylist: [/^\/api\//],
        },
      }),
    ],
  };
});
