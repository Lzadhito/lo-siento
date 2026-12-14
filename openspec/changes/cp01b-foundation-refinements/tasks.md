# Tasks

## 1. Content shape

- [ ] 1.1 Add the `Choice` schema and the target `per` field to `src/content/schemas.ts` and verify schema tests accept good and reject bad shapes (recommended not in options, both reps and seconds)
- [ ] 1.2 Change `start_kg` to tiers (`tier_1`, `tier_2`) in the schema and `programs.ts`, with bodyweight as its own value, and verify tests for the leg press 40/20 and farmer carry 30 seconds per hand
- [ ] 1.3 Add the `hip_thrust` exercise (cues and why split from the combined `docs/CONTENT.md` row) and make the Session A hinge slot a choice, and verify tests for the recommended bridge and both exercises being present
- [ ] 1.4 Set goblet squat `tier_2` to recommend bodyweight with 4 kg as an option, marked as an assumption, and verify the content test
- [ ] 1.5 Add the person-name scan over `src/content/` and update `catalog.test.ts` for tiers, and verify the scan fails when a name is added and passes otherwise

- [ ] 1.6 Add the warm-up choice (8 options, `knee_heavy` and `experienced_only` flags) and its `docs/CONTENT.md` row, and verify tests that easy bike is recommended, stair climber is `knee_heavy`, rowing is `experienced_only`, and the recommended option has neither flag
- [ ] 1.7 Verify a third tier id can be added in a test without changing the choice or target schemas

## 2. First run

- [ ] 2.1 Remove the fixed-person picker and the prefilled name from the setup screen and `ProfileForm`, and verify component tests show an empty name field and a saved profile with the typed name
- [ ] 2.2 Verify the first-launch Playwright test still passes at 390 px, offline included

## 3. App shell

- [ ] 3.1 Request persistent storage once on first run and verify a unit test with mocked refuse, throw and missing support
- [ ] 3.2 Switch the service worker to `prompt` mode and add the update toast, and verify a component test that nothing reloads until the user agrees and that dismissing keeps the old version

## 4. Docs and wrap-up

- [ ] 4.1 Update `CLAUDE.md`, `docs/ROADMAP.md` and `docs/FEEDBACK.md` (P1 becomes "before 20 Dec"; link FB-002 and FB-003 to this change) and the dates in the other change proposals for launch on 20 Dec 2026 and "build for two, design for many", and verify no stale "4 Jan" launch text remains outside `docs/PRD_LANJUTAN.md` context
- [ ] 4.2 Update `docs/ARCHITECTURE.md` (ExerciseDB personal use only, free-exercise-db fallback) and `docs/CONTENT.md` (bridge and hip thrust split, tier columns), and verify both agree with the content files
- [ ] 4.3 Run `typecheck`, `test`, `build` and the Playwright tests, and report any failure exactly as it is

## Workflow follow-up

- Archive the change after review so its deltas merge into `openspec/specs/`.
