# Tasks

## 1. Domain (tests first)
- [x] 1.1 `domain/consistency`: counted sessions, weeks with counts and complete flag, week streak, last week below target, milestones reached. Verify: unit tests incl. Sunday night Jakarta.
- [x] 1.2 `domain/session` short variant. Verify: unit tests.
- [x] 1.3 Summary metrics and baseline comparison. Verify: unit tests.

## 2. Data and session
- [x] 2.1 Short session start (`variant: short`), plan without cardio and with 3 load exercises. Verify: plan tests.
- [x] 2.2 Rewards, check-ins and share setting actions. Verify: tests with fake IndexedDB.

## 3. UI at 390 px
- [x] 3.1 Home: week progress, map, streak, total, short-version offer, reward reached card. Verify: component tests.
- [x] 3.2 Progress tab: rewards editor, baseline questions, load chart, summary. Verify: component tests.
- [x] 3.3 Session complete screen with optional share button. Verify: component test; no weight or food on it.
- [x] 3.4 Copy test (no judging words). Verify: passes.

## 4. Wrap-up
- [x] 4.1 Playwright offline at 390 px: a short session finishes and shows on the map. Verify: passes.
- [x] 4.2 Run `typecheck`, `test`, `build`. Verify: all pass; report failures exactly as they are.
