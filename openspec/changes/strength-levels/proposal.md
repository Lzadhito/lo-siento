# Proposal

## Why
FB-075: "How to make the workout more progressing leveling? [...] I will progress and I could see the roadmap!" The app raises the weights by itself, but shows only the past: a chart per exercise. Nothing shows what comes next.

## What Changes
- A strength level for six muscle groups: legs, glutes, chest, back, shoulders, arms.
- In the workout, above the sets of each exercise: the level of its muscle, a bar to the next one, and the weight that gets there ("it should be able to see it while working out", 29 Dec). A tap opens the road over the workout.
- A Strength levels card on Profile, under Progress: the level, a bar to the next one, and the weight that gets there.
- A road per muscle: the weights ahead on the move that holds the level, with the level each one gives.
- A new level shows right after the set that reached it, and again on the finish screen.
- Workouts already logged count from the first day.

## Out of scope
- Dates or a finish line, and old bests typed by hand.
- Changing how weights go up or down.
- Friends seeing levels, and any comparison between people.
- Levels for core, grip, calves and other small muscles.

## Capabilities
### New Capabilities
- `strength-levels`: levels per muscle group and the road ahead.

## Impact
- New pure functions in `src/domain/progression/`, a card and the road in `src/features/progress/`, a row in `ExerciseStep`, one line on the finish screen, `docs/RULES.md`, `docs/LAUNCH.md`. No migration, no server, works offline.
