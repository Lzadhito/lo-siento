import { defineConfig } from "@playwright/test";

const SIGNIN = ["**/signin.spec.ts", "**/high-fives.spec.ts", "**/moving-today.spec.ts", "**/follow.spec.ts", "**/feed-poke.spec.ts", "**/race.spec.ts", "**/train-together.spec.ts", "**/istiqamah.spec.ts", "**/friends-motion.spec.ts"];

export default defineConfig({
  testDir: "e2e",
  use: {
    viewport: { width: 390, height: 844 },
    // Optional: use an already-installed Chromium instead of Playwright's own download.
    launchOptions: process.env.PW_CHROMIUM_PATH
      ? { executablePath: process.env.PW_CHROMIUM_PATH, args: ["--no-sandbox"] }
      : {},
  },
  projects: [
    { name: "local", testIgnore: SIGNIN, use: { baseURL: "http://localhost:4173" } },
    // Built with a made-up Supabase address; e2e/fakeSupabase.ts answers for it. Nothing leaves the machine.
    { name: "signin", testMatch: SIGNIN, use: { baseURL: "http://localhost:4174", serviceWorkers: "block" } },
  ],
  // Two builds served side by side on purpose, so Vite's one-preview-per-project check is bypassed.
  webServer: [
    {
      command: "bun run build && bun run preview --port 4173 --strictPort --bypass-lock",
      url: "http://localhost:4173",
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: "bun run build --outDir dist-signin && bun run preview --outDir dist-signin --port 4174 --strictPort --bypass-lock",
      env: { VITE_SUPABASE_URL: "https://supabase.test", VITE_SUPABASE_ANON_KEY: "anon" },
      url: "http://localhost:4174",
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
