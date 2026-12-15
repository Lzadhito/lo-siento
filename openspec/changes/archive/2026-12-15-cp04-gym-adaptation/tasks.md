# Tasks

## 1. Content (needs Dito's review)
- [x] 1.1 Extend `ReplacementSchema` with `replaces`, `why`, `start_load`; add the 12 replacements, swaps between existing exercises and new machines. Verify: content tests (back-friendly only, ids resolve, one no-machine option per program exercise).

## 2. Domain (tests first)
- [x] 2.1 `domain/replacement`: offer order, knee filter, absent filter, max 3. Verify: unit tests.
- [x] 2.2 Machine status transitions and the permanent-swap offer after 2 misses. Verify: unit tests.

## 3. Data and plan
- [x] 3.1 Swap and machine actions (swap today, permanent, undo, found, not found). Verify: tests with fake IndexedDB.
- [x] 3.2 Plan applies swaps, permanent swaps and reorder; "try finding it again" tag. Verify: plan tests.

## 4. UI at 390 px
- [x] 4.1 Exercise screen: machine buttons, Swap sheet with 4 reasons, in-use choice, different-machine gallery, permanent offer. Verify: component tests.
- [x] 4.2 Gallery with start/end slots. Verify: component test.
- [x] 4.3 Profile lists permanent swaps with Undo. Verify: component test.

## 5. Wrap-up
- [x] 5.1 Playwright offline at 390 px: swap a missing machine mid-session and finish. Verify: passes.
- [x] 5.2 Run `typecheck`, `test`, `build`. Verify: all pass; report failures exactly as they are.
