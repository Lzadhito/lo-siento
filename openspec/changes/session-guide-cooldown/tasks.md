# Tasks

## 1. Prefill (FB-016)
- [x] 1.1 Tests, then `prefill` in `src/domain/progression/`; unit tests cover every set-logging and set-count scenario
- [x] 1.2 `buildToday` returns starting reps and sets per item; plan tests pass, including swaps, low energy and heavy soreness
- [x] 1.3 `ExerciseStep` starts each set from the prefill; component test logs a prefilled set and an edited one
- [x] 1.4 Update `docs/RULES.md` "Load" and check it matches the tests

## 2. Load guide (FB-017)
- [x] 2.1 Tests, then `loadGuide` with reasons up, eased, same, first time and unknown reps-left; unit tests pass
- [x] 2.2 Move the break ease from `finishSession` to `buildToday`; tests cover 14 and 21 days off, a changed load, and no second ease
- [x] 2.3 "Last time" and "Today" on the exercise card; component test per reason, copy test bans judging words
- [x] 2.4 "Next time" lists every weighted exercise; component test for a session with no changes

## 3. Cooldown (FB-018)
- [ ] 3.1 Check the stretch cues against the NHS page, then add the moves to `docs/CONTENT.md` and `src/content/`; catalog tests pass
- [x] 3.2 Optional cooldown card, outside the section count; component tests for skipping, next, the short version and sore days
- [x] 3.3 Add the moves to the safety sign-off list in `docs/LAUNCH.md`

## 4. Weak muscles (FB-015)
- [x] 4.1 Tests, then the pure "which muscles are marked" and "what gets pushed today" functions; unit tests pass
- [x] 4.2 Migration, type, sync mapping and `docs/DATA_MODEL.md`; RLS tests pass and the friend feed has no new field
- [x] 4.3 Chips on the finish screen; component test for mark, clear and finishing untouched
- [x] 4.4 Extra set and added exercise for marked muscles; plan and component tests including the safety days

## 5. Integration
- [x] 5.1 Playwright offline at 390 px: two sessions in a row show the prefill and guide; screenshots in light and dark
- [x] 5.2 Update the four rows in `docs/FEEDBACK.md`
- [x] 5.3 Run typecheck, test, build and e2e; all pass

## Workflow follow-up
- Apply the migration on the live database, on Dito's go, before merging.
