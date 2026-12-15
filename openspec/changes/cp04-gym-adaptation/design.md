# Design

## Context
cp02 builds today's plan from `programs` and `exercises`. Swaps, machine status and replacements have tables (`swaps`, `gym_machines`) but nothing uses them. `replacements.ts` is empty, waiting for review.

## Goals / Non-Goals
**Goals:** a missing or busy machine never ends a session; every offer is back-friendly; statuses are shared by the household; works offline.
**Non-Goals:** machine photos (Storage, CP07), real media (CP09), AI recognition (rejected), new exercises beyond the table below without Dito's OK.

## Replacement table (for Dito's review)
Start loads are guesses for tier 1 / tier 2 and are calibrated like any new exercise (RULES.md).

| Replaces | Replacement | Pattern | Machine | Knee-friendly | Start T1 / T2 |
|---|---|---|---|---|---|
| Leg press | Goblet squat to bench (existing) | squat | none | no | 8 kg / bodyweight |
| Leg press, goblet squat | Bodyweight squat to bench | squat | none | no | bodyweight |
| Goblet squat | Leg press (existing) | squat | leg press | no | 40 / 20 kg |
| Chest press | Incline push-up on a bench | horizontal push | none | yes | bodyweight |
| Chest press | Dumbbell floor press | horizontal push | none | yes | 8 / 4 kg |
| Chest press | Cable chest press, standing split stance | horizontal push | cable | yes | 10 / 5 kg |
| Lat pulldown | Single-arm cable pulldown, half kneeling | vertical pull | cable | yes | 10 / 5 kg |
| Lat pulldown | Band pulldown, seated | vertical pull | none (band) | yes | bodyweight |
| Glute bridge | Glute drive machine | hinge | glute drive | yes | 20 / 10 kg |
| Shoulder press | Seated dumbbell shoulder press, back supported | vertical push | none | yes | 6 / 4 kg |
| Cable row | Chest-supported dumbbell row | horizontal pull | none | yes | 8 / 4 kg |
| Cable row | Seated row machine | horizontal pull | row machine | yes | 25 / 15 kg |
| Leg curl | Lying leg curl | knee flexion | lying leg curl | yes | 15 / 10 kg |
| Leg curl | Stability ball leg curl | knee flexion | none (ball) | yes | bodyweight |
| Farmer carry | Suitcase carry (existing) | carry | none | yes | 8 / 5 kg |
| Suitcase carry | Farmer carry (existing) | carry | none | yes | 10 / 6 kg |

Left out on purpose: anything in CONTENT.md's "not allowed in the first 4 weeks", barbell back loading, assisted pull-up (its load works backwards).

## Decisions
1. **One exercise lookup.** Replacements become `Exercise` objects (kind `load`) through `allExercises`, so the plan, set logging and finish logic need no special case. Load history stays per exercise id; pattern is stored on each set (RULES.md).
2. **Swaps are rows.** A swap for today is a `swaps` row for the open session. A permanent swap is a `swaps` row with `permanent: true`; undo soft-deletes it and sets the machine back to `unknown`.
3. **Offer order** (pure function in `domain/replacement`): drop `absent` machines, drop non-knee-friendly in knee mode, then `found` machines, then no-machine options, then the rest; max 3.
4. **Machine status** (household, pure transition): found → `found`, miss 0. Can't find → `not_found_yet`, miss + 1. Miss count 2+ offers a permanent swap (sets `absent`). A `not_found_yet` machine found again becomes `found` and wins the next offer.
5. **In use**: "Do another exercise first" moves the exercise to after the next one, kept in screen state for this session.
6. **Next-session tag**: an item whose machine is `not_found_yet` shows "Try finding it again".
7. **Gallery**: daisyUI carousel with start/end placeholder slots; CP09 fills them.

## Risks / Trade-offs
- New exercises affect body safety → Dito reviews the table before merging; the PR says so up front.
- Band and stability ball may not exist at the gym → they're last in the offer order.
- Reorder is not persisted → a reload mid-session restores the program order (acceptable).

## Open Questions
- Does the gym have a cable station, glute drive, row machine and lying leg curl? Statuses will learn it.
