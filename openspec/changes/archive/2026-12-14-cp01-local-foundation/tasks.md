# Tasks

## 1. Scaffold

- [x] 1.1 Create `package.json` with exact pinned versions from design D1 (re-check each is still the latest compatible release first), the scripts `dev`, `build`, `preview`, `typecheck`, `test`, `e2e`, and a `.gitignore`; verify `npm install` succeeds and the lockfile is created
- [x] 1.2 Add `tsconfig.json` (strict, `jsxImportSource: "@solidjs/web"`), `vite.config.ts` with `vite-plugin-solid`, `index.html` and `src/app/main.tsx` rendering a hello screen; verify `npm run typecheck` and `npm run build` pass
- [x] 1.3 Add Tailwind 4 + daisyUI 5 with `cupcake` as the only theme (`src/app/styles.css`); verify the hello screen shows a daisyUI `btn` in the cupcake theme at 390 px (screenshot)
- [x] 1.4 Create the folders `src/app`, `src/data`, `src/domain`, `src/content`, `src/features/profile`; verify they exist and `npm run build` still passes

## 2. Test tools

- [x] 2.1 Configure Vitest with jsdom and `@solidjs/testing-library`, and add one smoke component test; verify `npm test` passes
- [x] 2.2 Configure Playwright at 390x844 with a web server on `vite preview`, run with `--trace off`, and add one smoke test that the hello screen loads; verify `npm run e2e` passes

## 3. App shell and navigation

- [x] 3.1 Add `createRouter` routes (Home, Profile, Settings placeholder), plain `<a href>` links, a daisyUI `dock` with safe-area padding, and an unknown-route fallback; verify with a component test that each route renders its screen
- [x] 3.2 Add `public/_redirects` and `netlify.toml` headers per design D8; verify `vite preview` serves a deep link (e.g. `/profile`) on reload in a Playwright test

## 4. PWA and offline

- [x] 4.1 Add `vite-plugin-pwa` (generateSW) with the manifest (name, standalone, theme color) and placeholder icons; verify `npm run build` emits `sw.js` and `manifest.webmanifest`
- [x] 4.2 Add a Playwright test: visit online, wait for the service worker to be active, go offline, reload on `/` and on a deep link; verify the shell loads both times
- [x] 4.3 Add a Playwright check that a full pass through the app triggers no requests to any other host; verify it passes

## 5. Content catalog

- [x] 5.1 Write Zod schemas for exercises, programs, machines, replacements and foods, with failing tests first for missing fields, wrong types and a food without `source` or `verified: false`; verify the tests pass once the schemas exist
- [x] 5.2 Add the content files from `docs/CONTENT.md` (10 load exercises, core, warm-up, cardio, programs A and B with per-person starting loads, machines used) and empty `replacements` and `foods`; verify a test loads every file through its schema
- [x] 5.3 Add a test that exercise ids equal the `docs/CONTENT.md` list and that none of the "not allowed in the first 4 weeks" exercises appear; verify it passes and fails when a fake exercise is added

## 6. Local store

- [x] 6.1 Define the Dexie schema for every table in `docs/DATA_MODEL.md` plus `outbox` (`src/data/db.ts`); verify with a test (fake-indexeddb) that every table can be read and starts empty
- [x] 6.2 Write failing tests first for `repo`: UUID id, `created_at`/`updated_at`, update moves `updated_at` only, soft delete, deleted rows hidden from reads, one outbox entry per write, and no row or entry when a write fails; then implement `src/data/repo.ts` until they pass
- [x] 6.3 Implement `useLiveQuery` (`src/data/useLiveQuery.ts`) with unsubscribe on cleanup; verify with a component test that adding a row updates the rendered list with no refresh

## 7. Profile

- [x] 7.1 Write failing tests first for birth-year validation and age (`src/domain/profile`): empty, future, under 18, over 100, valid, with the current year passed in; then implement until they pass
- [x] 7.2 Add a Zod schema for the profile (required fields, activity factor default 1.375, `share_with_partner` default false, pregnant flag only for female) with unit tests; verify they pass
- [x] 7.3 Build the first-run "Who is using this phone?" screen and profile form with daisyUI inputs, saving through `repo`, and redirect all routes to it until a profile exists; verify with component tests for missing field, invalid birth year, female-only flag and successful save
- [x] 7.4 Add profile editing on the Profile screen with the same validation; verify with a component test that a weight change is saved and other fields stay the same
- [x] 7.5 Add a Playwright test at 390 px: complete setup offline, reload, and verify the profile is still there and the app opens straight in

## 8. Integration check

- [x] 8.1 Run `npm run typecheck`, `npm test`, `npm run build` and `npm run e2e`; verify all pass and report any failure exactly as printed
- [x] 8.2 Add a short "Run, test and build" section to `README.md` listing the scripts; verify each listed command runs
- [x] 8.3 Run `npx -y @fission-ai/openspec@latest validate cp01-local-foundation`; verify it passes

## Workflow follow-up

- Archive the change with `/openspec-archive-change` after Dito approves.
- Then continue with `cp02-training-session`.
