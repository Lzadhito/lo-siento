# Tasks

## 1. Content and rules
- [ ] 1.1 `src/content/class-types.ts` (ids and names only); FB-026 row in `docs/FEEDBACK.md`
- [ ] 1.2 RULES.md "Complete week": classes count; "Class day" section with the hard-class tip window (assumption) and LAUNCH.md line

## 2. Domain (tests first)
- [ ] 2.1 `src/domain/classes/`: validate a class entry (type, custom name, 10-240 min, effort, today/yesterday)
- [ ] 2.2 `countedTimes(sessions, classes)` merge; week complete with 2 sessions + 1 class (test)
- [ ] 2.3 `hardClassTip(classes, lastSessionAt, now)` (tests: yesterday hard, today hard, easy, gym session since)
- [ ] 2.4 Calendar marks know a class day; achievements take classes for session and week counts only (tests)

## 3. Data
- [ ] 3.1 `ClassLog` type, Dexie new version with `class_logs`, repo add/update/soft-delete
- [ ] 3.2 Supabase migration `class_logs` with the workout_sessions RLS pattern; RLS test (sharing off returns nothing)
- [ ] 3.3 Sync pull/push for `class_logs`; export includes classes

## 4. UI
- [ ] 4.1 Class sheet (daisyUI modal bottom, chip groups, Save), last type preselected
- [ ] 4.2 /today "Did a class instead?" button and the hard-class tip line
- [ ] 4.3 Home calendar class icon, day sheet with Edit/Delete
- [ ] 4.4 Component test: log Muay Thai offline, week count goes up, tip shows next day

## 5. Check
- [ ] 5.1 Screenshots at 390 px, light and dark (sheet, /today tip, calendar)
- [ ] 5.2 Run typecheck, test, build (and e2e)
