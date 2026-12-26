# Proposal

## Why
FB-040: "Enrich grip core workouts". The muscle group "Grip & core" only has two carries, so Swap has one option there and the Core session is three exercises.

## What Changes
- Nine new moves in the group, listed in `docs/CONTENT.md` "Grip and core moves": dead bug, plank, Pallof press, ab wheel, hanging knee raise, dead hang, plate pinch, wrist curl and reverse wrist curl.
- A new pick on Today, **Grip & core**, and a fuller **Core** session.
- Swap shows every option of the group instead of the first 4.
- The dead bug stands in for a carry on a sore back or hurt hand day, where the carry was skipped before.
- The hanging knee raise and ab wheel can be picked by anyone and carry the "Not safe for back pain" chip, like the heavy barbell lifts (FB-019).

## Out of scope
- Sessions A and B, and the McGill Big 3 core section in every session.
- Russian twists, sit-ups and crunches with weight stay out (`docs/CONTENT.md`).

## Capabilities
### New Capabilities
- `grip-core-training`: the moves, the two sessions, and what happens on sore days.
### Modified Capabilities
- `exercise-swap`: no limit on the options.

## Impact
- `src/content/`, `plan.ts`, `swap.ts`, `src/domain/replacement`, `src/domain/session`, docs and nine photo pairs. No migration: the picked session is stored as plain text.
