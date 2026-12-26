# Proposal

## Why
FB-049: "Add weight progress, thus making every excercise record the weight, and have the weight chart for the user to review it." Read as the weight lifted per exercise, not body weight. The app logs kg per set already, but:

- The chart on Home is a bare line: no dates, no kg on the axis, and nothing visible after one workout.
- The glute bridge and the bar row have no kg field, so extra weight can't be recorded.
- Past sets can't be looked up anywhere.

## What Changes
1. **Every weighted exercise takes kg.** The two bodyweight-only moves start at "Body"; the app never adds weight to them.
2. **A real chart on Home.** kg on the axis, dates below, one dot per day. Tap or slide to see that day's sets.
3. **A page with all exercises** (`/lifts`): last weight and the shape of the line. One opens to start, last, best, the chart and every workout.

## Capabilities
### Modified Capabilities
- `beyond-scale`: the load chart.
- `set-logging`: weight on every exercise.

## Impact
- `src/domain/progression/weightHistory.ts`, `src/features/progress/`, `ExerciseStep.tsx`, `SetEditor.tsx`, router, RULES.md.
- No new table, no migration. Uses the sets already logged, so earlier workouts show up. Works offline.
- Built on PR 73, which changes the same set rows.
- Out of scope: estimated one-rep max, volume charts, weight for core holds and cardio.
