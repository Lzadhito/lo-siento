# Proposal

## Why
FB-019: workouts lean on machines, and the person wants to train more with the barbell. Today no exercise uses a bar with weight on it; the hip thrust photo shows one, but the app keeps it at bodyweight.

## What Changes
- Four new barbell moves and one upgrade, all with the back supported or lightly loaded:

| Move | Muscles | Replaces | Tier 1 start | Tier 2 start |
|---|---|---|---|---|
| Barbell bench press | Chest | Machine chest press | 20 kg | 10 kg |
| Bar row (hanging under a racked bar) | Upper back | Seated cable row | bodyweight | bodyweight |
| Landmine squat to bench | Legs | Goblet squat, leg press | 20 kg | 10 kg |
| Half-kneeling landmine press | Shoulders | Machine shoulder press | 20 kg | 10 kg |
| Hip thrust, now with a bar | Glutes & hamstrings | (already in the app) | bodyweight, then 10 kg | bodyweight, then 10 kg |

- A sixth pick on Today, **Barbell**: landmine squat, bench press, bar row, glute bridge (hip thrust when ready), landmine press. Warm-up, core and cardio stay.
- The same moves show up in Swap, so A, B and the other picks can use the bar too.
- Weights count the bar, and go up 2.5 kg at a time.
- All start loads and the step are **assumptions** for sign-off.

## Out of scope
- Deadlift, back squat, RDL and good morning. `docs/CONTENT.md` rules them out for the first 4 weeks, and adding them is a separate body-safety decision.
- Sessions A and B keep their exercises.

## Capabilities
### New Capabilities
- `barbell-training`: the barbell moves, the Barbell session and its safety rules.
### Modified Capabilities
- `exercise-swap`: up to 4 options instead of 3, so the bar isn't cut off the list.
- `load-progression`: a barbell step, and the bar counted in the weight.

## Impact
- `src/content/` (replacements, machines, media, focus sessions, schemas), `src/domain/progression`, `src/domain/safety`, `plan.ts`, `history.ts`, `swap.ts`, `docs/CONTENT.md`, `docs/RULES.md`, `docs/LAUNCH.md`.
- No migration: the picked session is already stored as plain text.
