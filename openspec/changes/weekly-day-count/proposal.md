## Why

Home shows fixed weekdays ("Mon · Wed · Fri") that a busy week breaks. FB-100: show "X of Y days this week" instead, so any day counts.

## What Changes

- The lower part of the Home calendar card shows "X of Y days this week", one dot per day of the goal, and the next good day until the week is done.
- The weekday picker, the "Use these days" offer and the dashed planned marks leave Home.
- Reminder days move to Settings, under the reminder switch, and repeat every week until changed.

## Capabilities

### Modified Capabilities

- `week-plan`: a day count replaces the plan on Home
- `push-notifications`: reminder days repeat
- `onboarding`: the picked days no longer show on Home

## Impact

`WeekCount.tsx` replaces `WeekPlanSection.tsx`; `ReminderDays.tsx` is new. One migration replaces `due_workout_reminders` (no table change). The start card and the finish screen show the same day count; a complete week still counts workouts.
