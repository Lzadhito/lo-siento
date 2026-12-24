# Tasks

## 1. Prefill (FB-016)
- [ ] 1.1 Tests, then `prefill` in `src/domain/progression/`; unit tests cover every set-logging and set-count scenario
- [ ] 1.2 `buildToday` returns starting reps and sets per item; plan tests pass, including swaps, low energy and heavy soreness
- [ ] 1.3 `ExerciseStep` starts each set from the prefill; component test logs a prefilled set and an edited one
- [ ] 1.4 Update `docs/RULES.md` "Load" and check it matches the tests

## 2. Load guide (FB-017)
- [ ] 2.1 Tests, then `loadGuide` with reasons up, eased, same, first time and unknown reps-left; unit tests pass
- [ ] 2.2 Move the break ease from `finishSession` to `buildToday`; tests cover 14 and 21 days off, a changed load, and no second ease
- [ ] 2.3 "Last time" and "Today" on the exercise card; component test per reason, copy test bans judging words
- [ ] 2.4 "Next time" lists every weighted exercise; component test for a session with no changes

## 3. Cooldown (FB-018)
- [ ] 3.1 Check the stretch cues against the NHS page, then add the moves to `docs/CONTENT.md` and `src/content/`; catalog tests pass
- [ ] 3.2 Optional cooldown card, outside the section count; component tests for skipping, next, the short version and sore days
- [ ] 3.3 Add the moves to the safety sign-off list in `docs/LAUNCH.md`

## 4. Weak muscles (FB-015)
- [ ] 4.1 Tests, then the pure "which muscles are marked" and "which focus fits" functions; unit tests pass
- [ ] 4.2 Migration, type, sync mapping and `docs/DATA_MODEL.md`; RLS tests pass and the friend feed has no new field
- [ ] 4.3 Chips on the finish screen; component test for mark, clear and finishing untouched
- [ ] 4.4 Suggestion on Today; component test for the tap and for a focus that doesn't fit

## 5. Integration
- [ ] 5.1 Playwright offline at 390 px: two sessions in a row show the prefill and guide; screenshots in light and dark
- [ ] 5.2 Update the four rows in `docs/FEEDBACK.md`
- [ ] 5.3 Run typecheck, test, build and e2e; all pass

## Workflow follow-up
- Apply the migration on the live database, on Dito's go, before merging.
