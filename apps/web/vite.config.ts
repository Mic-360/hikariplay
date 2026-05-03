import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { SvelteKitPWA } from '@vite-pwa/sveltekit';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit(),
    SvelteKitPWA({
      registerType: 'autoUpdate',
      strategies: 'generateSW',
      includeAssets: ['favicon.svg', 'icon-192.svg', 'icon-512.svg'],
      manifest: {
        name: 'HikariPlay',
        short_name: 'HikariPlay',
        description: 'Personal streaming for your Drive library',
        theme_color: '#07080d',
        background_color: '#07080d',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/icon-192.svg', sizes: '192x192', type: 'image/svg+xml', purpose: 'any maskable' },
          { src: '/icon-512.svg', sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' },
        ],
      },
      workbox: {
        navigateFallback: '/',
        globPatterns: ['client/**/*.{js,css,ico,png,svg,webp,woff,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /\/api\/poster\?.*/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'hikariplay-posters',
              expiration: { maxEntries: 200, maxAgeSeconds: 30 * 24 * 60 * 60 },
            },
          },
          {
            // Poster image hosts (AniList CDN, OMDb / Amazon images, Drive thumbnail)
            urlPattern: /^https:\/\/(s4\.anilist\.co|m\.media-amazon\.com|lh3\.googleusercontent\.com|drive\.google\.com)\/.*/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'hikariplay-poster-images',
              expiration: { maxEntries: 200, maxAgeSeconds: 30 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // /api/videos: try network first, fall back to cache
            urlPattern: /\/api\/videos.*/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'hikariplay-videos',
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 5, maxAgeSeconds: 24 * 60 * 60 },
            },
          },
        ],
        // Don't cache video streams or large media
        navigateFallbackDenylist: [/^\/api\//, /^\/watch\/.*/],
      },
      devOptions: { enabled: false },
    }),
  ],
});
