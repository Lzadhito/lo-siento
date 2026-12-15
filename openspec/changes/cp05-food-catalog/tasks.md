# Tasks

## 1. Content
- [x] 1.1 ~30 foods across places with lighter versions and estimated prices, all `verified: false`; 3 warteg packs; 3 home menus; schemas. Verify: content tests (ids resolve, unverified labelled, ≥ 30 foods).

## 2. Domain (tests first)
- [x] 2.1 `domain/nutrition/plate`: sum kcal, protein, price of a list of foods. Verify: unit tests.
- [x] 2.2 `domain/safety/lowEnergy`: drops 2 sessions in a row, 3-day average, empty log asks. Verify: unit tests per RULES.md line.

## 3. UI at 390 px
- [x] 3.1 Catalog by place, tap to log. Verify: component test.
- [x] 3.2 Warteg mode: packs, tick sides, totals, tips, log plate. Verify: component test.
- [x] 3.3 Home menu screen with plate guide. Verify: component test.
- [x] 3.4 Low-energy card on Home. Verify: component test.

## 4. Wrap-up
- [x] 4.1 Playwright offline at 390 px: build a warteg plate and log it. Verify: passes.
- [x] 4.2 Run `typecheck`, `test`, `build`. Verify: all pass; report failures exactly as they are.
