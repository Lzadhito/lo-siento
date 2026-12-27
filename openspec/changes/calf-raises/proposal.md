# Proposal

## Why
FB-062: "Have you add calves workout? I can't see them". The app only has a calf stretch in the cooldown.

## What Changes
- A new muscle group, **Calves**, with five moves listed in `docs/CONTENT.md` "Calf moves".
- The standing calf raise joins the Legs & glutes session. The other four are in Swap.
- Calves count as leg training: they rest when the knee hurts, and get the extra set in a shorter week.
- Calves marked "still feels weak" add the standing calf raise to the next recommended session.

## Out of scope
- Sessions A and B, and the standing calf machine (it presses down on the spine).

## Capabilities
### New Capabilities
- `calf-training`: the moves, where they show up, and what happens on sore days.

## Impact
- `src/content/`, `plan.ts`, leg rules in `src/domain/`, docs, five drawings. No migration.
