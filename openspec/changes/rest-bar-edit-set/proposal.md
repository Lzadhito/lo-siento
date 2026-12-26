# Proposal

## Why
Two notes from the gym. The rest timer sits inside the exercise card, so it scrolls out of view (FB-041). A set checked off with the wrong kg or reps can't be fixed (FB-042).

## What Changes
- **FB-041** The rest timer is a bar over the full width at the bottom of the screen: time left, the next set, "Skip rest". It stays there while scrolling, and there is only one, for the exercise logged last.
- **FB-042** Tapping a checked set opens it for a correction of kg and reps, with Save and Cancel. The sets still to log follow a corrected weight when it came from that set.
- **FB-043** A finished section on the workout screen has a green outline. The theme's navy outline covered the one it already had.
- **FB-046** The weight control moves from the top of the exercise into every set, so each set has its own weight. A change also goes to the sets after it, up to one that was changed itself.
- **FB-047** Set, kg, reps and ✓ sit on one line under column headings, also while a checked set is corrected.

## Capabilities

### Modified Capabilities
- `set-logging`: where the rest timer sits, and correcting a logged set.

## Impact
- `ExerciseStep.tsx`, `SetEditor.tsx` (new), `SessionScreen.tsx`, `actions.ts`. No new data, no migration.
- Out of scope: sets of a finished session, and changing the reps left answer.
