# Proposal: CP02 Training session (16-19 Dec, launch 20 Dec)

## Why
Problems P1-P10 (don't know what to do, form, load, no coach, back safety). This is the core of the app, and the earlier it reaches the gym the sooner real feedback arrives.

## What Changes
- **F01** Today's session: correct A/B rotation per person (Dito A-B-A / B-A-B, wife A / B), order, sets, reps, "why this exercise". A missed session never creates debt.
- **F02** One screen per exercise: media, machine picture, 2-3 technique points including back position. Works offline. Uses placeholder or free-exercise-db photos until CP09.
- **F04** Per-person load and seat/pad settings.
- **F05** Set guide: log reps, "how many more could you do?", rest timer (60-90 s), next-set target.
- **F06** Auto load: calibration, up, down per `RULES.md`, as pure functions with tests first.
- **F09** Safety brake: back/knee/leg screening, pre-session check, post-session soreness (heavy soreness: next session minus 1 set). Danger signs tell the user to stop and see a doctor.

## Capabilities

### New Capabilities
- `training/session-plan`: which session is today and what it contains.
- `training/set-logging`: logging sets, RIR, rest timer.
- `training/load-progression`: calibration and load changes.
- `safety/screening`: screening, pre/post checks, danger signs.

### Modified Capabilities
None.

## Impact
- `src/domain/progression`, `src/domain/week`, `src/features/session`, `src/features/safety`.
- Uses the **(assumption)** values from `RULES.md` as written, collected in one constants file so CP10 sign-off can change them in one place.
- Done when: one full session can be done offline in the browser at 390 px.
