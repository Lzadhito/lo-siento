## Why

A finished workout could only be looked at as a "Session done" line under the Home calendar. A wrong weight or an accidental workout couldn't be fixed once the done screen was gone (FB-108).

## What Changes

- Tapping a calendar day with one gym workout and nothing else opens it (`/log/:id`).
- A day with more than one thing lists the gym workouts under the calendar, next to the classes and walks already there.
- On a finished workout: fix a set's kg and reps, remove a set, add a set, or delete the whole workout (after a warning).
- A past gym workout can reopen its finish screen (`/log/:id/recap`, FB-109), with share and delete on it.
- Classes and walks keep their Edit and Delete under the calendar.

## Capabilities

### New Capabilities

- `workout-log`: viewing, correcting and removing a finished workout.

## Impact

No migration. Deletes are soft and sync as usual. Saved loads follow a correction only when it changes what the finished sessions say (`docs/RULES.md` "Fixing a finished workout").
