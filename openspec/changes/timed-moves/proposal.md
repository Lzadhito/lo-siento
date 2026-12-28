# Proposal

## Why
FB-074: "Add timer for timer based workout". Carries, holds and stretches are counted in seconds, but the app has no countdown for them, so the person counts in their head or uses another app.

## What Changes
- A Start button on everything done by time: carries, dead hang and plank sets, core holds, cooldown stretches, the warm-up and cardio.
- 5 seconds to get ready, then the countdown, in a bar at the bottom of the screen.
- Moves done on each side run both sides, with 5 seconds to switch.
- For a set, the end logs it with the seconds done and starts the rest. ✓ by hand still works.
- A short beep to go, the FB-070 chime to stop.

## Out of scope
- Counting the 3 core rounds, or saving core holds, warm-up and cardio.
- Keeping a countdown when the person leaves the workout page.

## Capabilities
### New Capabilities
- `timed-moves`: the countdown for moves done by time.

## Impact
- `src/domain/session/workTimer.ts`, `src/features/session/`, `src/features/timer/alerts.ts`, five targets in `src/content/exercises.ts`. No migration, no server.
