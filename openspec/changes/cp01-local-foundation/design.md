# Design

## Context

The repo holds only docs and OpenSpec setup. No code exists. The stack, pinned versions and Solid 2.0 API notes are decided and spiked in the archived `choose-tech-stack` change (D1, D2, D4); this design doesn't repeat them. Motivation: see proposal.md, "Why". Behavior: see `specs/`.

## Goals / Non-Goals

**Goals:**
- A scaffold that builds, tests and typechecks on Solid 2.0 with exact pinned versions.
- One write path to Dexie, so the outbox can never be skipped.
- A profile identity that can be linked to a Supabase user in CP07 without migrating data.

**Non-Goals:**
- Login, Supabase, sync, any network call (CP07).
- Real replacements and foods (CP04, CP03/05). The schemas ship; the lists start empty.
- Training, food or progress screens.
- Linking a Netlify site (needs an account; CP07+).

## Decisions

### D1. Scaffold
Use the versions recorded in the archived design D1 and its spike: `solid-js` and `@solidjs/web` 2.0.5, `vite-plugin-solid` 3.0.0-next.27, `@solidjs/router` 2.0.1, `dexie` 4.4.7, `vite-plugin-pwa` 2.0.0, `tailwindcss` + `@tailwindcss/vite` 4.3.5, `daisyui` 5.8.3, `vitest` 5.1.2, `@solidjs/testing-library` 1.0.0-rc.2, `jsdom`. Add `zod` and `@playwright/test`. At scaffold time, check each is still the latest compatible release, then pin exact versions (no `^`) in `package.json` and the lockfile. `tsconfig` sets `strict` and `jsxImportSource: "@solidjs/web"`. Scripts: `dev`, `build`, `preview`, `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `e2e` (Playwright).
- Alternative: a Solid starter template. Rejected: the 2.0 templates may lag, and the spike already proved this manual setup.

### D2. Folders
Follow CLAUDE.md: `src/app` (routes, layout), `src/data` (`db.ts`, `repo.ts`, `useLiveQuery.ts`), `src/domain` (pure logic), `src/content` (JSON/TS and Zod schemas), `src/features/profile` (new, for the profile screens). Features never import Dexie directly; they go through `src/data`.

### D3. Single write path with the outbox
`repo` exposes `create`, `update`, `softDelete` and read helpers. Each write runs in one Dexie transaction covering the target table and `outbox`, so row and entry are saved together or not at all. The outbox row is `{ id, table, row_id, op: 'upsert' | 'delete', payload, created_at }`. `repo` sets `id` (`crypto.randomUUID()`), `created_at`, `updated_at` and `deleted_at`. Reads filter out rows with `deleted_at`. Nothing consumes the outbox yet.
- Alternative: Dexie hooks that write the outbox automatically. Rejected: hidden behavior is harder to test and reason about; an explicit function is clearer.

### D4. Dexie to Solid bridge
`useLiveQuery(querier)` wraps `liveQuery(...).subscribe()` into a `createSignal`, and unsubscribes with `onCleanup`. The spike proved this works on 2.0. Screens read only through it, which keeps rule 2 (UI reads Dexie).

### D5. Profile identity and the later Supabase link
The profile has its own UUID `id` and a nullable `user_id` that stays null in this checkpoint. Personal rows added later store `profile_id` rather than `user_id`. In CP07, login fills `user_id` on the profile, and sync maps `profile_id` to that user. So no local data is rewritten. The "who is this phone" choice is a local label (Dito or partner), not an account.
- The profile also stores `display_name` and `activity_factor` (default 1.375), because DATA_MODEL and RULES use them.

### D6. Birth year validation is a pure function
Plausible range: the user is 18 to 100 years old in the current year. It lives in `src/domain/profile` with tests written first, takes the current year as an argument (no hidden clock), and returns a typed error the UI can show.

### D7. Content
Zod schemas for exercises, programs, machines, replacements and foods. Data shipped now: the 10 load exercises, McGill core, warm-up and cardio, programs A and B, with per-person starting loads and the machines those exercises use, all taken from `docs/CONTENT.md`. `replacements` and `foods` are empty arrays that still pass validation. A test loads every content file through its schema and asserts that exercise ids are within the CONTENT.md list. The foods schema requires `source`, and `verified: false` when it is unknown (rule 7). Content is imported as modules, so it is bundled and precached with the app.

### D8. PWA and Netlify files
`vite-plugin-pwa` (generateSW) precaches the shell and content. `public/_redirects` holds `/* /index.html 200`, and `netlify.toml` sets `no-cache` on `sw.js` and the manifest and long cache on hashed assets, per archived D4. Icons are a simple placeholder set (192, 512, maskable) to replace later.

### D9. Navigation
`@solidjs/router` with `createRouter({ routes })` and plain `<a href>` links. daisyUI `dock` as bottom nav. Routes: Home, Profile, Settings placeholder. Before a profile exists, every route redirects to the first-run screen.

## Risks / Trade-offs

- [Solid 2.0 is new and Claude's knowledge leans 1.x] → Check the official 2.0 docs before using an API; the spike notes list the known changes.
- [Two prerelease build tools] → Pinned exactly; move to stable when published.
- [Offline e2e flakiness with the service worker] → Wait for the service worker to be active before going offline; wait out the daisyUI modal transition (~300 ms) in any UI test.
- [Age rule of 18-100 is my assumption] → Marked as an assumption; the range is one constant, so Dito can change it.
- [Empty replacements and foods] → The specs only require the schema; CP03-CP05 fill them.

## Open Questions

- Which exact placeholder name and colors for the app icon? Can wait until before CP10.
