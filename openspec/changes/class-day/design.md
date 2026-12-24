# Design

## Context
The week, calendar and achievements count finished `workout_sessions` with at least one weighted set (`countedSessions` in `src/features/session/history.ts`). A class has no sets, so it needs its own row and an explicit place in the count.

## Goals / Non-Goals
**Goals:** log a class in under 10 seconds, offline; credit it in the week, calendar and session counts; a body-aware suggestion for the next gym session.
**Non-Goals:** recording what was done inside the class, calories burned, heart rate, class schedules, a "class mode" program, new exercises, desktop layout.

## Decisions

### Separate table, not a fake workout session
`class_logs`: `id, user_id/profile_id, done_on (YYYY-MM-DD, Jakarta), done_at (timestamptz, for ordering), class_type, custom_name (null unless Other, max 40 chars), body_parts (text[] of 'legs'|'upper'|'core'|'full'), duration_min, effort ('easy'|'solid'|'hard'), note (optional, max 140), created_at, updated_at, deleted_at`.
Rejected: a `workout_sessions` row with no sets. Session code assumes sets (progression, days since last session, heavy soreness, recap, A/B rotation), and every one of those would need a guard.

### Counting
- `countedDays = countedSessions ∪ classes` as finish times. `weeks()` and `calendarMarks()` already take a list of times, so they only get a longer list.
- Achievements: classes add to the session count and complete weeks. Load and short-session achievements ignore them.
- A gym session and a class on the same day count as two, the same as two gym sessions today.

### Body parts
- Chips: Legs, Upper body, Core, Full body (Full body clears the others). At least one is required.
- Preset per class type, editable: Muay Thai, Boxing, HIIT, Dance → Full body; Spin → Legs; Yoga, Pilates → Core; Other → none until picked. **(assumption: Dito to confirm the presets)**

### Effort
Easy, Solid, Hard (Dito chose type, duration, effort, 20 Dec). Neutral colors only.

### Next gym session considers the class
- `classSuggestion(classes, lastGymAt, now, kneeStopLegs)`: looks at classes on today or the 2 days before (Jakarta) with no gym session finished since. Worked parts are merged.
  - legs → suggest **Upper body** focus
  - upper → suggest **Legs & glutes** focus (not when the knee check says stop legs; then no focus suggestion)
  - full, or legs + upper → suggest the **30-minute version**
  - core only → nothing (Big 3 is daily-safe low-load core work)
- /today shows one line above the picker, e.g. "Muay Thai worked your legs yesterday. Upper body is a good pick today." with a "Use it" link that selects it. Recommended stays selected until tapped. Loads, sets and the A/B rotation never change. (Dito chose suggest-only, 21 Dec)
- The 2-day window is an assumption (typical 24-72 h recovery for beginners); goes in LAUNCH.md.
- Soreness and back pain are still asked by the existing quick check before the gym session, so the class sheet does not repeat them.

### Durations
Chips 30, 45, 60, 90 min, plus a number field (10-240). Default 60.

### Calories
No change to targets. The TDEE activity factor already assumes regular training, and adding burned calories would need made-up numbers (rule 7) and invites "earning food". The class sheet shows nothing about food.

### UI
- /today: a secondary button at the end of the page (Start session is fixed at the bottom of the screen), "Did a class instead?", opening a daisyUI bottom-sheet modal with chip groups (type, duration, effort, day) and Save. After save: a short positive toast ("Class logged. Counts for your week.") and Home.
- Home calendar: class days get the done mark with a small glove/class icon; under the calendar, the picked day lists its classes with Edit and Delete (second tap confirms), and today or yesterday also offers "Add a class".
- Copy stays casual, no "instead of the gym" guilt and no "skipped" wording.

### Privacy
Same RLS as `workout_sessions`: owner reads and writes; the partner view reads only while sharing is on (default off). Friends feed does not get classes in this change.

## Risks / Trade-offs
- A logged class can't be checked, so someone could log many to fill the week. The app trusts the person; no limit (Dito chose "same as a gym session", 24 Dec).
- Another thread is reworking session logging; this change does not touch the session screen, only /today's button area, to keep conflicts small.
- The migration must be applied on live Supabase before class rows sync; apply it before the app version ships, because the restore on a new phone reads every table and stops when one is missing. The same migration adds `class_logs` to `delete_account_rows`.
