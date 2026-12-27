# Proposal

## Why
FB-056: Home had two ways in, the gym session and a "Walk 15 min" button, and sports had no place at all. Dito wants one start button, with the choice on top of today's session.

## What Changes
- Home has one start button. The walk button is gone.
- Today has an activity picker on top. It always starts on Workout.
- Walk, Bike and Elliptical show the walk length and timer on Today. `/walk` redirects there.
- A sport or a class shows a short form on Today. It replaces "Did a class instead?".
- New sports: padel, tennis, badminton, running, swimming, football, basketball.
- "Class" becomes "Activity" where the text now also covers sports, also for friends.

## Capabilities
### Modified Capabilities
- `walk-workout`: a walk starts from Today.
- `class-day`: sports, and logging on Today.

## Impact
- `TodayScreen.tsx`, `Home.tsx`, `ClassSheet.tsx`, `WalkPanel.tsx`, `class-types.ts`, copy.
- No migration: a sport is a `class_logs` row. Friends still learn only the kind, never which sport.
- Out of scope: a timer for sports, remembering the last activity.
