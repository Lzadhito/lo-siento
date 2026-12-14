# Tasks

## 1. Constants and profile tier
- [x] 1.1 Add `src/domain/constants.ts` with every assumed number from design decision 6, each commented as an assumption. Verify: `typecheck` passes and a test imports them.
- [x] 1.2 Add `tier` to the profile type, schema, form (recommended pick plus other option with reason) and Dexie. Verify: profile schema and form tests cover recommend, change and a pre-cp02 profile asking once.

## 2. Domain logic (tests first)
- [x] 2.1 `domain/week`: Monday-Sunday week in Asia/Jakarta and sets per week (2 in week one, 3 after). Verify: unit tests including a week boundary at Sunday night.
- [x] 2.2 `domain/session`: next template, warm-up filtering by knee mode and level, bridge-to-hip-thrust offer. Verify: unit tests for first session, after A, after a long gap, knee mode, rowing hidden.
- [x] 2.3 `domain/progression`: calibration, going up, going down (pain 20%, two weak sessions 10%, over 2 weeks 10%), low-energy minus a set, bodyweight steps. Verify: unit tests per RULES.md row.
- [x] 2.4 `domain/safety`: danger signs, knee table, knee mode off after 2 clean sessions, soreness removes one set. Verify: unit tests per RULES.md row.

## 3. Data access
- [x] 3.1 Repo helpers for sessions, set logs, exercise settings and pain checks, with resume of an open session. Verify: repo tests against fake IndexedDB.

## 4. Session UI at 390 px
- [x] 4.1 Home shows today's session with order, sets, targets, loads and why lines. Verify: component test and a Playwright check at 390 px.
- [x] 4.2 Exercise screen with cues, machine name, seat note and placeholder media. Verify: component test; works with network offline.
- [x] 4.3 Set logger with reps (or seconds), RIR question, rest timer and next-set target. Verify: component tests; timer test with a fake clock.
- [x] 4.4 Finish flow: soreness question, load changes shown with reasons, session saved. Verify: test that finishing after one weighted exercise counts.

## 5. Safety UI
- [x] 5.1 First screening and pre-session check, including danger-sign stop screen and knee mode. Verify: component tests for each RULES.md knee row; session cannot start on a danger sign.
- [x] 5.2 Safety and load copy with a test against banned words (failed, debt, streak, missed) and no red styling for skipped sessions. Verify: copy test passes.

## 6. Wrap-up
- [x] 6.1 Playwright offline run at 390 px: one full session from open to finish with no network. Verify: the test passes.
- [x] 6.2 Update docs: mark tier picking and the cp01b carry-overs done in CONTENT.md, add the assumption list to the PR. Verify: docs diff reviewed.
- [x] 6.3 Run `typecheck`, `test`, `build`. Verify: all pass; report failures exactly as they are.
