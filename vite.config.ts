import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        // The lazy analytics chunk gets a recognizable name so it can stay out of the precache.
        chunkFileNames: (chunk) => (chunk.moduleIds.some((id) => id.includes("/posthog-js/")) ? "assets/posthog-[hash].js" : "assets/[name]-[hash].js"),
      },
    },
  },
  plugins: [
    solid(),
    tailwindcss(),
    VitePWA({
      // A new version waits for the user's OK (src/app/UpdateToast.tsx): no reload mid-session.
      registerType: "prompt",
      injectRegister: false,
      includeAssets: ["icons/icon.svg"],
      manifest: {
        name: "Side Quest",
        short_name: "Side Quest",
        description: "Pocket coach for gym, sports, food and consistency.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#f1f5f7",
        theme_color: "#f1f5f7",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // Shell and content are bundled JS/CSS/HTML; exercise photos are public/media/**/*.webp (about 1.5 MB), drawings are *.svg.
        globPatterns: ["**/*.{js,css,html,svg,png,webp,webmanifest,woff2}"],
        // The lazy analytics chunk (posthog-js, ~340 KB) is fetched on demand, not installed with the app.
        globIgnores: ["**/posthog-*.js"],
        navigateFallback: "/index.html",
        // FB-007 / FB-008: push and notification-click handlers.
        importScripts: ["/push-sw.js"],
      },
    }),
  ],
});
