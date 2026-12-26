# Proposal

## Why
FB-019: workouts lean on machines, and the person wants to train more with the barbell. Today no exercise uses a bar with weight on it; the hip thrust photo shows one, but the app keeps it at bodyweight.

## What Changes
- Nine new barbell moves, listed with start loads in `docs/CONTENT.md` "Barbell moves": bench press, bar row, landmine squat, landmine press, back squat, deadlift, Romanian deadlift, shoulder press and bent-over row. The hip thrust can now carry a bar.
- Two new picks on Today: **Barbell** (easy on the back, for everyone) and **Powerlifting** (squat, bench, deadlift, shoulder press, bar row).
- **Back-safe moves**, a personal switch in Settings, hides the heavy lifts for that person only. It starts on for someone who picked "Back problems" in the first screening.
- Heavy lifts open 4 weeks after the first session, or right away at the level "Going strong".
- The same moves show up in Swap. Weights count the bar and go up 2.5 kg at a time.

## Out of scope
- Sessions A and B keep their exercises.
- Low-rep strength programs and max attempts.

## Capabilities
### New Capabilities
- `barbell-training`: the barbell moves, the two sessions, back-safe moves and who sees the heavy lifts.
### Modified Capabilities
- `exercise-swap`: up to 4 options instead of 3, so the bar isn't cut off the list.
- `load-progression`: a barbell step, and the bar counted in the weight.

## Impact
- `src/content/` (replacements, machines, media, focus sessions, schemas), `src/domain/progression`, `src/domain/safety`, `plan.ts`, `history.ts`, `swap.ts`, `docs/CONTENT.md`, `docs/RULES.md`, `docs/LAUNCH.md`.
- No migration: the picked session is already stored as plain text, and the switch is a `pain_checks` row like the screening.
