# Proposal

## Why
People new to exercise need a reason to come back tomorrow, and the app pays out too late for them.
- **A walk earns nothing.** A gym session only counts with at least one weighted exercise. Someone who only walks on the treadmill and taps Finish gets a mark on the calendar, but 0 for the week, no achievement and no progress toward their own reward. The only way around it is to log a "class" called Other, which asks five questions and needs 10 minutes.
- **Rewards are far apart.** At 2 workouts a week, only 5 of the first 10 workouts unlock anything (1st, 2nd, 5th, 8th, 10th). The first own-reward slot is 4 complete weeks away.

## What Changes
1. **Walks count.** "Just 5 minutes" sits on Home next to Start session. Start a timer, or log a walk already done in two taps. From 5 minutes it counts like any workout. The timer celebrates at 5 minutes, during the walk; everything after is a bonus.
2. **Every workout day gives a sticker.** Finish a gym session, a class or a walk and open a surprise sticker for an album. Always something, never "nothing this time". 24 stickers, then a gold round.
3. **A warm welcome back.** The first workout after 5 or more days away gives a bonus sticker. The app never says how long it was.
4. **Own rewards start sooner.** New slots at 3, 6 and 12 workouts, before the 4, 8 and 12 week ones. Home shows the next one: "1 more to: foot massage".
5. **How did it feel?** One optional tap after a walk (Good, OK, Tough). After "Tough" the app suggests a slower or shorter next one.

Everyone gets the same thing. There is no beginner switch: early workouts are simply where most first-time rewards sit.

## Capabilities
### New Capabilities
- `easy-movement`: log or time a walk or other easy cardio, and count it.
- `stickers`: a sticker for each workout day, the album and the bonus for coming back.
### Modified Capabilities
- `rewards`: earlier slots for own rewards, and the next one on Home.

## Impact
- `src/domain/achievements/`, `src/domain/classes/`, `src/features/achievements/`, `src/features/classes/`, Home, `docs/RULES.md`, `docs/LAUNCH.md`.
- One small migration: `class_logs` accepts 5 minutes (today 10) and an optional `feel`. Applied to the live database only on the owner's go. Access rules stay the same: hidden from others by default.
- Out of scope: XP and levels, leaderboards, streaks, push reminders, step counters, calories burned.
