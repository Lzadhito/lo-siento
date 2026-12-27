# Proposal

## Why
FB-064: "I want core workouts to be swapable with another bundle of core workout. One of the core i think its the gripping in the pull up machine then leg raise". Core is the only strength section without a Swap button, and it is the same three moves every session.

## What Changes
- A Swap button on the Core card opens a sheet with ready-made bundles, each with three photos. One tap swaps the whole section for this session.
- Three bundles next to the default: Hang + leg raise, Planks, Ab wheel.
- Each core move shows its own dose (hold or reps).
- The hanging knee raise says how to make it harder: straighten the legs.

## Out of scope
- Remembering the pick for the next session.
- Swapping a single core move, or logging core sets.
- New exercises: every move was already in `docs/CONTENT.md`.

## Capabilities
### New Capabilities
- `core-bundles`: the bundles, and which are offered today.

## Impact
- `src/content/core-bundles.ts`, `src/features/session/`, docs. No migration: the pick is a row in `swaps` with `from_exercise` "core".
