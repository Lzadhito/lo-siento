# Proposal: CP04 Gym adaptation (23-24 Dec, after launch)

## Why
Problems P21-P23, P30, P31: machines missing or busy, pain, boredom. Without swaps a missing machine ends the session.

## What Changes
- **F07** Machine recognition: found / not found / "I see a different machine"; statuses `unknown`, `found`, `not_found_yet`, `absent`; own machine photo; no AI.
- **F08** Swap: not found, in use (replace or reorder), pain, bored; 2-3 back-friendly replacements, `found` machines first; permanent swap after 2 misses, undoable.
- **F10** Knee mode: 0-10 scale changes the session per `RULES.md`; ends after 2 pain-free sessions.
- **F03** Exercise gallery: swipeable media + start/end photos (placeholders until CP09).

## Capabilities

### New Capabilities
- `training/machine-status`
- `training/exercise-swap`
- `safety/knee-mode`
- `training/exercise-gallery`

### Modified Capabilities
- `training/session-plan`: session content now reflects swaps and knee mode.

## Impact
- Replacement table is proposed for Dito's review before it goes into code (per ROADMAP M3). Only exercises in `CONTENT.md`.
- Machine photos are stored locally now; upload to Storage comes in CP07.
