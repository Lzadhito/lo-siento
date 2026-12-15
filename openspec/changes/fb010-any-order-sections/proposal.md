# Proposal: Weighted exercises in any order (FB-010)

## Why
At a busy gym the next machine is often taken. Today the only way around it is "Do another exercise first", which moves the current exercise back by one. People want to jump straight to whatever is free.

## What Changes
- After core, and after each weighted exercise while 2 or more are left, a "What's next?" screen lists the weighted exercises still to do (program order, the next one marked "Suggested"). The person taps whichever they want. The step counter doesn't count this screen.
- Warm-up and core stay locked at the start, cardio stays at the end. **(assumption, Dito didn't answer)**
- Each exercise is still done as a whole (all sets) before the next.
- The new order lasts for this session only. No "out of order" wording.
- The ±30-minute session still takes the first 3 weighted exercises of the program; doing them in another order doesn't change which 3 are in.
- `docs/RULES.md` gets a "Session order" section; `docs/CONTENT.md` points to it.

## Capabilities

### Modified Capabilities
- `session-plan`: session order allows weighted exercises in any order.

## Impact
- `src/domain/session/session.ts` (`bringForward`), `src/features/session/SessionScreen.tsx`.
- Unit tests in `session.test.ts`, e2e in `e2e/session.spec.ts`.
