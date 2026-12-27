# Proposal

## Why
FB-068: "My bicep and tricep are very undertrained, i dont think there are choices in the app for that muscles", then "Also find out another muscles that doesn't listed". Eight muscle groups had no exercise of their own.

## What Changes
- New groups in Swap: Biceps, Triceps, Side shoulders, Rear shoulders, Upper traps, Outer hips, Inner thighs, Shins. The 23 moves are in `docs/CONTENT.md` "More muscles".
- A new **Arms** session, also offered in "What do you want to train next?".
- Upper body gets a dumbbell curl and a triceps pushdown.
- A muscle marked "still feels weak" that A and B don't train adds its first move to the next recommended session.

## Out of scope
- Sessions A and B, neck moves, back extensions.

## Capabilities
### New Capabilities
- `muscle-coverage`: the new groups, where they show up, and what happens on sore days.

## Impact
- `src/content/`, `plan.ts`, leg and hand rules in `src/domain/`, docs, 21 photo pairs, two drawings. No migration.
- Stacked on `calf-raises` (PR 92).
