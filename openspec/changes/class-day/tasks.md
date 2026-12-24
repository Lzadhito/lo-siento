# Tasks

## 1. Content and rules
- [x] 1.1 `src/content/class-types.ts` (ids, names, default body parts); FB-026 row in `docs/FEEDBACK.md`
- [x] 1.2 RULES.md "Complete week": classes count; "Class day" section with body-part suggestion rules and the 2-day window (assumptions) and LAUNCH.md line

## 2. Domain (tests first)
- [x] 2.1 `src/domain/classes/`: validate a class entry (type, custom name, 10-240 min, effort, body parts, today/yesterday)
- [x] 2.2 `countedTimes(sessions, classes)` merge; week complete with 2 sessions + 1 class (test)
- [x] 2.3 `classSuggestion(classes, lastGymAt, now, kneeStopLegs)` (tests: legs, upper, full, legs+upper, core only, knee stop, 3 days ago, gym since)
- [x] 2.4 Calendar marks know a class day; achievements take classes for session and week counts only (tests)

## 3. Data
- [x] 3.1 `ClassLog` type, Dexie new version with `class_logs`, repo add/update/soft-delete
- [x] 3.2 Supabase migration `class_logs` with the workout_sessions RLS pattern; RLS test (sharing off returns nothing)
- [x] 3.3 Sync pull/push for `class_logs`; export includes classes

## 4. UI
- [x] 4.1 Class sheet (daisyUI modal bottom, chip groups, Save), last type preselected
- [x] 4.2 /today "Did a class instead?" button and the suggestion line with "Use it"
- [x] 4.3 Home calendar class icon, day sheet with Edit/Delete
- [x] 4.4 Component test: log Muay Thai offline, week count goes up, Upper body suggested next day after a legs class

## 5. Check
- [x] 5.1 Screenshots at 390 px, light and dark (sheet, /today suggestion, calendar)
- [x] 5.2 Run typecheck, test, build (and e2e)
