# Proposal

## Why
FB-075: "How to make the workout more progressing leveling? [...] I will progress and I could see the roadmap!" The app raises the weights by itself, but shows only the past: a chart per exercise. Nothing shows what comes next.

## What Changes
- A strength level for six muscle groups: legs, glutes, chest, back, shoulders, arms.
- A Strength levels card on Profile, under Progress: the level, a bar to the next one, and the weight that gets there.
- A road per group: the weights ahead, with the level each one gives.
- After a workout, a new level shows once on the finish screen.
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
- New pure functions in `src/domain/progression/`, a card and page in `src/features/progress/`, one line on the finish screen, `docs/RULES.md`, `docs/LAUNCH.md`. No migration, no server, works offline.
