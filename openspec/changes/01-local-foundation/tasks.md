# Tasks

## 1. Verify the scaffold

- [ ] 1.1 Confirm the existing scaffold (Solid 2.0, Tailwind/daisyUI `cupcake`, Vitest, Playwright, folders `src/app`, `src/data`, `src/content`, `src/domain`) and verify `typecheck`, `test` and `build` pass before any change; add `fake-indexeddb` as a dev dependency and verify install succeeds
- [ ] 1.2 Add a placeholder home screen using daisyUI and verify it renders at 390 px with no horizontal scroll

## 2. PWA and offline shell

- [ ] 2.1 Configure vite-plugin-pwa (prompt updates, manifest, icons) to precache the app shell and content only, and verify the build output contains no exercise media
- [ ] 2.2 Add the Netlify files: SPA redirect, `no-cache` for `sw.js` and the manifest, long caching for hashed assets, and verify a test reads the built files for each rule
- [ ] 2.3 Request persistent storage on first run and verify a unit test shows the app still starts when it is refused, throws or is unsupported
- [ ] 2.4 Add the update toast and verify with a component test that it shows on a new version and reloads only after the user agrees
- [ ] 2.5 Add a Playwright test against the built preview: load online, go offline, reload at 390 px, and verify the home screen renders (`--trace off`)

## 3. Local data store

- [ ] 3.1 Implement the account-scoped Dexie opener (`lo-siento:<id>`, table definitions passed in) and the delete-on-logout function, and verify tests that account B cannot read account A's rows and that logout removes the database
- [ ] 3.2 Implement `repo.save` / `repo.remove` with UUID, timestamps and soft delete, and verify tests for new row, update, and delete-then-read
- [ ] 3.3 Write the row and its outbox entry in one transaction and verify tests for an offline save and for an outbox failure rolling back the row (fake-indexeddb, test-only table)
- [ ] 3.4 Add the Solid live-query primitive and verify a component test shows the list updating after a save with no network
- [ ] 3.5 Document the conventions and write path in `docs/ARCHITECTURE.md` and verify the text matches the code

## 4. Program content

- [ ] 4.1 Define Zod schemas for exercise, target (reps or seconds, per side/hand), `Choice<T>` and tiered starting loads, and verify schema tests accept good and reject bad shapes
- [ ] 4.2 Add exercise data from `docs/CONTENT.md` (glute bridge and hip thrust separate, McGill Big 3, warm-up, cardio) with technique points and reason lines, and verify the schema test passes
- [ ] 4.3 Add Sessions A and B with the hinge-slot choice and tiered loads (goblet squat `tier_2` as an assumption), and verify tests for order, the hinge choice, farmer carry as 3x30 s per hand, and the leg press loads
- [ ] 4.4 Add the allowed-list, banned-movement and recommended-is-an-option tests and verify they fail when an unlisted or banned exercise, or a bad recommendation, is added
- [ ] 4.5 Add the person-name scan over `src/content/` and verify it fails when a name is added

## 5. Docs and wrap-up

- [ ] 5.1 Update `CLAUDE.md` and `docs/ROADMAP.md` for launch on 20 Dec 2026 and "build for two, design for many", and verify no stale "4 Jan" launch text remains outside `docs/PRD_LANJUTAN.md` context
- [ ] 5.2 Update `docs/ARCHITECTURE.md` (ExerciseDB personal use only, free-exercise-db fallback, per-account database) and `docs/CONTENT.md` (bridge and hip thrust split, tier-based loads), and verify both agree with the content files
- [ ] 5.3 Run `typecheck`, `test`, `build` and the Playwright offline test, and report any failure exactly as it is

## Workflow follow-up

- Archive the change after review.
- Remove or rewrite master's `cp01-local-foundation` stub, which this change supersedes.
