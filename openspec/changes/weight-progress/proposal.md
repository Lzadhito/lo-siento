# Proposal

## Why
FB-050: "Add weight progress, thus making every excercise record the weight, and have the weight chart for the user to review it." Dito meant body weight, recorded with every workout. The first build read it as the weight lifted; he asked to keep that too.

Body weight:
- It can only be logged on a page linked from Food, so it is easily forgotten.
- It has weekly averages in a list, no chart.

Weight lifted:

- The chart on Home is a bare line: no dates, no kg on the axis, and nothing visible after one workout.
- The glute bridge and the bar row have no kg field, so extra weight can't be recorded.
- Past sets can't be looked up anywhere.

FB-053: "Lets move all progress to profile, so frineds can see it and we can share it to instagram as pic."
- Progress sits on Home, where friends can't get to it, and there is nothing to share but a line of text.

## What Changes
Progress on Profile:
1. **Profile opens on Progress.** Workouts so far, complete weeks, body weight, lifting, summary. The form moves to a second tab. Home keeps the calendar, the plan and this week.
2. **Friends can open your profile** from the Friends page, if you turn it on. Body weight is a second choice. Both are off by default and enforced in the database.
3. **A picture to share** through the phone's share menu, or to save. A web app can't open an Instagram story by itself.

Body weight:
1. **Asked with every workout.** An optional field on Today, saved with the session or class. The last weight is only a hint, never saved by itself.
2. **A chart on Home and on the Weight page.** One dot per day; tapping one shows it with the week's average. Home can also save today's weight.

Weight lifted:
1. **Every weighted exercise takes kg.** The two bodyweight-only moves start at "Body"; the app never adds weight to them.
2. **A real chart on Home.** kg on the axis, dates below, one dot per day. Tap or slide to see that day's sets.
3. **A page with all exercises** (`/lifts`): last weight and the shape of the line. One opens to start, last, best, the chart and every workout.

## Capabilities
### Modified Capabilities
- `beyond-scale`: the load chart.
- `weight-trend`: logging with a workout, and the chart.
- `set-logging`: weight on every exercise.
- `consistency-map`, `user-profile`: progress on Profile.
- `friend-accounts`: a friend's profile page and its two choices.

### New Capabilities
- `progress-share`: the picture.

## Impact
- `src/domain/progression/weightHistory.ts`, `src/features/progress/`, `src/features/body/`, `TodayScreen.tsx`, `ExerciseStep.tsx`, `SetEditor.tsx`, router, RULES.md.
- No new table. One migration (`20270109000000_friend_progress.sql`): two switches and `friend_progress()`. It must be applied before the deploy.
- The charts use the sets already logged, so earlier workouts show up. Works offline.
- Built on PR 73, which changes the same set rows.
- Out of scope: a friend's week map or target, comparing people, estimated one-rep max, volume charts, weight for core holds and cardio.
