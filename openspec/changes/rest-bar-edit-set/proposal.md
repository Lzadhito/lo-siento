# Proposal

## Why
Two notes from the gym. The rest timer sits inside the exercise card, so it scrolls out of view (FB-040). A set checked off with the wrong kg or reps can't be fixed (FB-041).

## What Changes
- **FB-040** The rest timer is a bar over the full width at the bottom of the screen: time left, the next set, "Skip rest". It stays there while scrolling, and there is only one, for the exercise logged last.
- **FB-041** Tapping a checked set opens it for a correction of kg and reps, with Save and Cancel. The sets still to log follow a corrected weight when it came from that set.

## Capabilities

### Modified Capabilities
- `set-logging`: where the rest timer sits, and correcting a logged set.

## Impact
- `ExerciseStep.tsx`, `SetEditor.tsx` (new), `SessionScreen.tsx`, `actions.ts`. No new data, no migration.
- Out of scope: sets of a finished session, and changing the reps left answer.
