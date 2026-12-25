# Proposal

## Why
FB-039: with 4 workouts planned, the last one on Tuesday and today Saturday, only 3 can still happen. The app keeps recommending the same full-body session, so the week ends with a good part of its training left out, or with full body on two days in a row.

## What Changes
- When the workouts left are more than the days left, Recommended splits the full-body work: Upper body and Legs & glutes on alternating days, or full body when only one day is left after a rest day.
- The main lifts of that session get one extra set, except on days when a safety rule says no.
- One line on the Today card says why, looking forward only.

## Capabilities
### Modified Capabilities
- `session-plan`: the recommendation can depend on the days left in the week.

## Impact
- `src/domain/week/catchUp.ts` (new, pure), `plan.ts`, `history.ts`, `TodayScreen.tsx`. No new data, no migration, no new exercises.
- Out of scope: the weekly target and what counts as a complete week.
