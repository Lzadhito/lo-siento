# Tasks

## 1. Scaffold and quality gates

- [x] 1.1 Scaffold Vite + React + TypeScript (strict) with Framework7 React under `src/app/`, pin versions in the lockfile, and verify `npm run build` succeeds
- [x] 1.2 Add `typecheck`, `test` (Vitest) and `build` scripts and verify all three pass on a fresh install
- [x] 1.3 Add a placeholder home screen in Framework7 at 390 px and verify it renders without horizontal scroll

## 2. PWA and offline shell

- [x] 2.1 Configure vite-plugin-pwa to precache the app shell and content only, with a manifest and icons, and verify the built output contains no exercise media
- [x] 2.2 Request `navigator.storage.persist()` on first run and verify a unit test shows the app still starts when it is refused
- [x] 2.3 Add an update prompt for new versions and verify a manual check of reload after a rebuild
- [x] 2.4 Add a Playwright test against `vite preview`: load online, go offline, reload at 390 px, and verify the home screen renders (`--trace off`)

## 3. Local data store

- [ ] 3.1 Create the account-scoped Dexie opener (`lo-siento:<account id>`) with a delete-on-logout function, and verify a test that account B cannot read account A's rows and that logout removes the database
- [ ] 3.2 Implement `repo.save` / `repo.remove` with UUID, timestamps and soft delete, and verify tests for new row, update and delete-then-read
- [ ] 3.3 Write the row and outbox entry in one transaction and verify tests for offline save and for an outbox failure rolling back the row (fake-indexeddb, test-only table)
- [ ] 3.4 Document the conventions and the write path in `docs/ARCHITECTURE.md` and verify it matches the code

## 4. Program content

- [ ] 4.1 Define Zod schemas for exercise, target (reps or seconds, per side/hand), `Choice<T>` and tiered starting loads, and verify schema tests accept good and reject bad shapes
- [ ] 4.2 Add exercise data from `docs/CONTENT.md` (ten load exercises including glute bridge and hip thrust as separate entries, McGill Big 3, warm-up, cardio) with technique points and reason lines, and verify the schema test passes
- [ ] 4.3 Add Sessions A and B with the hinge slot choice and tiered starting loads (goblet squat `tier_2` as an assumption), and verify tests for exercise order, the hinge choice and load values
- [ ] 4.4 Add the allowed-list and banned-movement tests and verify they fail when an unlisted or banned exercise is added
- [ ] 4.5 Verify no content file contains a person's name, by a test over the content tree

## 5. Docs and integration

- [ ] 5.1 Update `CLAUDE.md` and `docs/ROADMAP.md`: launch 20 Dec 2026, "build for two, design for many"; verify no "4 Jan" launch references remain outside `docs/PRD_LANJUTAN.md` context
- [ ] 5.2 Update `docs/ARCHITECTURE.md` (ExerciseDB personal use only, free-exercise-db fallback, per-account database) and `docs/CONTENT.md` (bridge and hip thrust split, tier-based starting loads); verify they agree with the content files
- [ ] 5.3 Run `typecheck`, `test`, `build` and the Playwright offline test together and report failures exactly as they are

## Workflow follow-up

- Archive the change after review.
- Change 02 (auth, households, profiles, RLS) comes next and supplies the account id.
