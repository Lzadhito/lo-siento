# Proposal: CP02 Training session (16-19 Dec, launch 20 Dec)

## Why
Problems P1-P10 (don't know what to do, form, load, no coach, back safety). This is the core of the app, and the earlier it reaches the gym the sooner real feedback arrives.

## What Changes
- **F01** Today's session: the next A/B session for this person (alternates after each finished session, starting with A, so 2x and 3x a week both work with no weekday schedule), order, sets, reps, "why this exercise". A missed session never creates debt.
- **F02** One screen per exercise: media, machine picture, 2-3 technique points including back position. Works offline. Uses placeholder or free-exercise-db photos until CP09.
- **F04** Per-person load and seat/pad settings. A person picks a **tier** (load column) in their profile; the app recommends one, they can change it (FB-003 groundwork from cp01b).
- **F05** Set guide: log reps, "how many more could you do?", rest timer (60-90 s), next-set target.
- **F06** Auto load: calibration, up, down per `RULES.md`, as pure functions with tests first.
- **Carried over from cp01b:** warm-up choice filtered by knee mode (stair climber hidden; rowing hidden for everyone until the level picker exists), and the bridge-to-hip-thrust rule (FB-002).
- **F09** Safety brake: back/knee/leg screening, pre-session check, post-session soreness (heavy soreness: next session minus 1 set). Danger signs tell the user to stop and see a doctor.

## Capabilities

### New Capabilities
- `session-plan`: which session is today, what it contains, warm-up choice.
- `set-logging`: logging sets, reps in reserve, rest timer, next-set target.
- `load-progression`: calibration, up/down rules, bridge-to-hip-thrust.
- `safety-screening`: screening, pre/post checks, knee mode, danger signs.

### Modified Capabilities
- `user-profile`: adds a tier pick (recommended, changeable).

## Impact
- `src/domain/progression`, `src/domain/week`, `src/features/session`, `src/features/safety`.
- Uses the **(assumption)** values from `RULES.md` as written, collected in one constants file so CP10 sign-off can change them in one place.
- Done when: one full session can be done offline in the browser at 390 px.
