import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { sharedSw } from '@lulushu12/la-shared/vite/swPlugin.js'

// Two build targets share this config:
//   `vite build`                 → GitHub Pages, served from /life-architecture/breathe/
//   `vite build --mode android`  → Capacitor, served from the WebView root
// The Android WebView serves bundled assets from the origin root, so the
// Pages sub-path would 404 there; relative URLs work in both places.
export default defineConfig(({ mode }) => ({
  plugins: [react(), sharedSw({ name: 'breathe' })],
  base: mode === 'android' ? './' : '/life-architecture/breathe/',
  resolve: {
    alias: { '@shared': path.resolve(__dirname, 'node_modules/@lulushu12/la-shared/src') },
    dedupe: ['react', 'react-dom', '@capacitor/core', '@capacitor/app', '@capacitor/local-notifications'],
  },
  // @shared is app source that happens to live in node_modules: serve it
  // as-is in dev rather than pre-bundling it, so every shared module loads
  // once and sees this app's import.meta.env.
  optimizeDeps: { exclude: ['@shared', '@lulushu12/la-shared'] },
}))
