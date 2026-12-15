# Tasks

## 1. Domain logic (tests first)
- [x] 1.1 Constants for allowance (deficit 400, floors 1500/1200, protein 1.4 g/kg, recalc 2 kg, options 3-5), each marked as an assumption where RULES.md says so. Verify: typecheck.
- [x] 1.2 `domain/nutrition/allowance`: BMR, TDEE, deficit, floor, protein, pregnant/breastfeeding, weight in use from weekly averages. Verify: unit tests per RULES.md line.
- [x] 1.3 `domain/nutrition/today`: Jakarta day key, totals with pending count, remaining, options and the over case. Verify: unit tests including midnight Jakarta and over the allowance.
- [x] 1.4 `domain/nutrition/search`: case- and accent-insensitive search over catalog and my foods. Verify: unit tests.
- [x] 1.5 `domain/body/trend`: weekly averages for weight and waist, change from the week before. Verify: unit tests.

## 2. Content
- [x] 2.1 Starter list of 14 foods in `src/content/foods.ts`, all `verified: false`. Verify: catalog schema test passes.

## 3. Data and actions
- [x] 3.1 Food actions: log from catalog, log my food (use count), log text (manual or pending), save as my food, delete. Body metric save. Verify: tests against fake IndexedDB.

## 4. UI at 390 px
- [x] 4.1 Food tab: today card (allowance, eaten, left, pending), my food chips, search, free text, today's list, ideas. Verify: component tests.
- [x] 4.2 Weight screen: add weight/waist, weekly averages. Verify: component test.
- [x] 4.3 Copy test for food and body copy (no judging words). Verify: test passes.

## 5. Wrap-up
- [x] 5.1 Playwright offline at 390 px: log a known food in two taps, add free text, see it pending, add a weight. Verify: passes.
- [x] 5.2 Run `typecheck`, `test`, `build`. Verify: all pass; report failures exactly as they are.
