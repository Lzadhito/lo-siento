# Proposal

## Why
FB-045: weights should go up by themselves, the way an experienced trainer would do it. The app already has a rule (12 reps on every set with 2 left), but in practice it rarely moves:

- It only fires when "reps left" is answered on every set, and that answer is optional. Someone who never taps it stays on the same weight forever.
- Nothing asks for more reps. Sets start at last time's numbers, so 10, 10, 10 can repeat for months.
- Every step is the same number of kg. On a machine, 2.5 kg is 25% at 10 kg and 2.5% at 100 kg.
- After a jump, 9 reps twice counts as too heavy, so the weight can bounce up and down.
- Within a workout, only the first set of the first 2 sessions can change the weight.

## What Changes
Reps first, then weight:

1. **A goal on every exercise.** "Today: 20 kg. Goal: 11, 11, 10", one or two reps more than last time.
2. **The weight goes up without extra taps.** Top reps with 2 or more left: next session. Top reps without an answer: after two sessions in a row.
3. **Steps that fit the weight.** About 5%, rounded to what the equipment allows. Light dumbbells move by 1 kg.
4. **A big jump is earned.** The bigger the step compared with the weight, the more reps first: 12, 15, 20 or 25.
5. **Room to land.** After an increase, 8 reps is fine. Only under 8 reps twice in a row eases the weight.
6. **Set to set.** Clearly too light or too heavy: the next set changes by one step, says why, and can be changed back.
7. **Carries progress too.** More seconds first, then more weight.
8. **No increases on the wrong day:** low energy, sore back, knee mode (legs), stopped for pain, pregnant or breastfeeding.

## Capabilities
### Modified Capabilities
- `load-progression`: when and how far the load moves, between sessions and between sets.

## Impact
- `src/domain/progression/`, `src/domain/constants.ts`, `actions.ts`, `history.ts`, `plan.ts`, `ExerciseStep.tsx`, `FinishStep.tsx`, `safety/copy.ts`, RULES.md, LAUNCH.md.
- No new table, no migration, no new exercises. Works offline: everything comes from logged sets.
- Build after PR 70 (kg in each set row) and PR 72 (Smith machine), which change the same files.
- Out of scope: easing off automatically on a plateau, low-rep strength work, max attempts, charts.
