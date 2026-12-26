# Proposal

## Why
The app pays out too late for people new to exercise.
- **A walk earns nothing.** A gym session only counts with at least one weighted exercise. Someone who only walks on the treadmill and taps Finish gets a mark on the calendar, but 0 for the week, no achievement and no progress toward their own reward.
- **Rewards are far apart.** At 2 workouts a week, only 5 of the first 10 workouts unlock anything (1st, 2nd, 5th, 8th, 10th). The first own-reward slot is 4 complete weeks away.

## What Changes
1. **A walk workout that grows.** Four levels, warm-up and cool-down included:

   | Level | Total | Easy | Brisk | Easy |
   |---|---|---|---|---|
   | 1 | 15 min | 5 | 5 | 5 |
   | 2 | 20 min | 5 | 10 | 5 |
   | 3 | 25 min | 5 | 15 | 5 |
   | 4 | 30 min | 5 | 20 | 5 |

   Three walks at a level that didn't feel hard open the next one. From 15 minutes in a day, walking counts as a workout at every level, so the bar never moves up on anyone.
2. **A quest path on Home.** Every workout of any kind is one step on a path of 12, with stops at 1, 3, 6, 9 and 12. Then a new path starts.
3. **Own rewards sit on the path,** at steps 3, 6 and 12, instead of 4 weeks away.
4. **One true win after every workout,** from the person's own numbers: "Longest walk yet", "60 minutes this week".
5. **A double step for coming back** after 5 or more days, without saying how long it was.
6. **After level 4,** the app offers a light 30-minute strength session once a week as an optional next quest. Walking alone doesn't train the whole body.

Everyone gets the same thing. There is no beginner switch.

## Capabilities
### New Capabilities
- `walk-workout`: a guided or logged walk with levels that counts for the week.
- `quest-path`: steps, stops, the win line and the double step.
### Modified Capabilities
- `rewards`: own rewards at path steps.

## Impact
- `src/domain/walk/`, `src/domain/quest/` (new, pure), `src/features/classes/`, `src/features/achievements/`, Home, `docs/RULES.md`, `docs/LAUNCH.md`.
- No new table and no migration: a walk is a `class_logs` row, "how did it feel" uses its effort (Easy, Solid, Hard), and the path is worked out from history. Access rules stay the same: hidden from others by default.
- Out of scope: XP, leaderboards, streaks, sticker album, push reminders, step counters, calories burned.
