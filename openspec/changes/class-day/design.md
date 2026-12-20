# Design

## Context
The week, calendar and achievements count finished `workout_sessions` with at least one weighted set (`countedSessions` in `src/features/session/history.ts`). A class has no sets, so it needs its own row and an explicit place in the count.

## Goals / Non-Goals
**Goals:** log a class in under 10 seconds, offline; credit it in the week, calendar and session counts; one safe hint after a hard class.
**Non-Goals:** recording what was done inside the class, calories burned, heart rate, class schedules, a "class mode" program, new exercises, desktop layout.

## Decisions

### Separate table, not a fake workout session
`class_logs`: `id, user_id/profile_id, done_on (YYYY-MM-DD, Jakarta), done_at (timestamptz, for ordering), class_type, custom_name (null unless Other, max 40 chars), duration_min, effort ('easy'|'solid'|'hard'), note (optional, max 140), created_at, updated_at, deleted_at`.
Rejected: a `workout_sessions` row with no sets. Session code assumes sets (progression, days since last session, heavy soreness, recap, A/B rotation), and every one of those would need a guard.

### Counting
- `countedDays = countedSessions ∪ classes` as finish times. `weeks()` and `calendarMarks()` already take a list of times, so they only get a longer list.
- Achievements: classes add to the session count and complete weeks. Load and short-session achievements ignore them.
- A gym session and a class on the same day count as two, the same as two gym sessions today.

### Effort and the next-day tip
- Effort chips: Easy, Solid, Hard. Neutral colors only.
- `hardClassTip(classes, now)`: true when a Hard class is on today or yesterday (Jakarta) and no gym session was finished since. /today shows: "Hard class yesterday. The 30-minute version is a good pick today." It does not preselect anything, change loads, sets or the A/B pick. **(assumption: Dito to confirm the wording and that "yesterday" is the right window)**
- Soreness and back pain are still asked by the existing quick check before the next gym session, so the class sheet does not repeat them.

### Durations
Chips 30, 45, 60, 90 min, plus a number field (10-240). Default 60.

### Calories
No change to targets. The TDEE activity factor already assumes regular training, and adding burned calories would need made-up numbers (rule 7) and invites "earning food". The class sheet shows nothing about food.

### UI
- /today: a secondary button under Start session, "Did a class instead?", opening a daisyUI bottom-sheet modal with chip groups (type, duration, effort, day) and Save. After save: a short positive toast ("Class logged. Counts for your week.") and Home.
- Home calendar: class days get the done mark with a small glove/class icon; the day sheet lists the class with Edit and Delete.
- Copy stays casual, no "instead of the gym" guilt and no "skipped" wording.

### Privacy
Same RLS as `workout_sessions`: owner reads and writes; the partner view reads only while sharing is on (default off). Friends feed does not get classes in this change.

## Risks / Trade-offs
- A logged class can't be checked, so someone could log many to fill the week. The app trusts the person; no limit (unless Dito picks "max 1 per week" on card 1).
- Another thread is reworking session logging; this change does not touch the session screen, only /today's button area, to keep conflicts small.
- The migration must be applied on live Supabase before class rows sync; until then they stay on the phone and the outbox retries.
