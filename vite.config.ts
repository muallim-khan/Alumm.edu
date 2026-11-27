import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
export default defineConfig({
  build: { target: 'es2020', rollupOptions: { output: { manualChunks: { react: ['react', 'react-dom', 'react-router-dom'], forms: ['react-hook-form', 'zod', '@hookform/resolvers'], search: ['fuse.js'] } } } },
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate', includeAssets: ['favicon.svg', 'icon-192.png'],
    workbox: { globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,webmanifest}'], navigateFallback: '/index.html', cleanupOutdatedCaches: true },
    manifest: { name: 'Alumm: practical learning', short_name: 'Alumm', description: 'Fast, low-data learning that works offline.', theme_color: '#123B66', background_color: '#F8FAFC', display: 'standalone', start_url: '/', scope: '/',
      icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] },
  })],
})
