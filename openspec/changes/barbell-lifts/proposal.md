# Proposal

## Why
FB-019: workouts lean on machines, and the person wants to train more with the barbell. Today no exercise uses a bar with weight on it; the hip thrust photo shows one, but the app keeps it at bodyweight.

## What Changes
- Nine new barbell moves, listed with start loads in `docs/CONTENT.md` "Barbell moves": bench press, bar row, landmine squat, landmine press, back squat, deadlift, Romanian deadlift, shoulder press and bent-over row. The hip thrust can now carry a bar.
- Two new picks on Today: **Barbell** (easy on the back, for everyone) and **Powerlifting** (squat, bench, deadlift, shoulder press, bar row).
- Swap offers every move of the muscle group to everyone. Moves that aren't back-safe carry a "Not safe for back pain" chip instead of being hidden (Dito, 26 Dec, after trying the first version with a back-safe switch and a 4-week wait).
- Weights count the bar and go up 2.5 kg at a time.

## Out of scope
- Sessions A and B keep their exercises.
- Low-rep strength programs and max attempts.

## Capabilities
### New Capabilities
- `barbell-training`: the barbell moves, the two sessions and the back pain chip.
### Modified Capabilities
- `exercise-swap`: the whole muscle group instead of 3 options.
- `load-progression`: a barbell step, and the bar counted in the weight.

## Impact
- `src/content/` (replacements, machines, media, focus sessions, schemas), `src/domain/progression`, `src/domain/safety`, `plan.ts`, `history.ts`, `swap.ts`, `docs/CONTENT.md`, `docs/RULES.md`, `docs/LAUNCH.md`.
- No migration: the picked session is already stored as plain text.
