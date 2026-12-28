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
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
