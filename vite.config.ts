import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  // Relative paths keep the same build working on GitHub Pages, local previews
  // and inside the mobile shells without hard-coded repository names.
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/*.png", "icons/icon.svg", "fonts/*.woff2"],
      manifest: {
        name: "Babblebee: Kids Speech Games",
        short_name: "Babblebee",
        description:
          "Speech therapy games for ages 3–6: speech sounds, mouth gym, listening, rhymes and words. Daily practice, offline, no ads, no accounts.",
        lang: "en",
        dir: "ltr",
        theme_color: "#FFF8EE",
        background_color: "#FFF8EE",
        display: "standalone",
        orientation: "any",
        start_url: "./",
        scope: "./",
        categories: ["education", "kids", "games"],
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
        shortcuts: [
          {
            name: "Picture Puzzle",
            short_name: "Picture Puzzle",
            description: "Play Picture Puzzle.",
            url: "./",
            icons: [{ src: "icons/icon-192.png", sizes: "192x192", type: "image/png" }],
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2,mp3,json,webmanifest}"],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: "index.html",
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
