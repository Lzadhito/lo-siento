# Proposal

## Why
FB-052: when a workout ends, the app asks how sore the person is and which muscles feel weak. It doesn't ask which exercise was too little today, or what the person would like to train next. Both are easiest to answer right then, and both should change the next workout.

## What Changes
- The "Nice work" screen asks two optional questions, one tap each, saved right away:
  - "Anything feel too easy?" lists the exercises just done.
  - "What do you want to train next?" lists Upper body, Chest, Legs & glutes and Core.
- An exercise marked too easy gets a step more weight next time when its reps allow it, otherwise one more set. "Next time" on the same screen shows it at once.
- Today opens on the picked body part, once. Any other session is one tap away.

## Capabilities
### New Capabilities
- `after-workout`: the two questions and what is saved.
### Modified Capabilities
- `load-progression`: a too-easy answer can move the weight.
- `session-plan`: the next session can start on the picked body part.

## Impact
- `FinishStep.tsx`, `SessionScreen.tsx`, `TodayScreen.tsx`, `actions.ts`, `plan.ts`, `history.ts`, `progression.ts`.
- Two nullable columns on `workout_sessions`. The migration has to be on the live database before the app goes live, or finished workouts with an answer won't sync.
- Out of scope: the soreness and weak muscle questions stay as they are. No new exercises.
