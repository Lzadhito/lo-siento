# Proposal: Weighted exercises in any order (FB-010)

## Why
At a busy gym the next machine is often taken. Today the only way around it is "Do another exercise first", which moves the current exercise back by one. People want to jump straight to whatever is free.

## What Changes
- After the warm-up, scrollable **section tabs** (daisyUI tabs) at the top of the session, progress bar below, list every section: Core, the five weighted exercises, Cardio, Finish. Tap any one to go there, any time, in any order, even halfway through an exercise (logged sets stay; come back to finish it).
- Done sections show a ✓ (soft green, never red). "Next" goes to the first section not done yet, in program order, then to Finish.
- The counter shows "X of N done" instead of a position.
- The warm-up stays first. **(assumption)** Everything else is free order (Dito: "jumble across the sections in random order"; a forced "What's next?" screen was tried and rejected).
- The ±30-minute session still takes the first 3 weighted exercises of the program; order doesn't change which 3 are in.
- `docs/RULES.md` "Session order"; `docs/CONTENT.md` points to it.

## Capabilities

### Modified Capabilities
- `session-plan`: session order allows weighted exercises in any order.

## Impact
- `src/features/session/SessionScreen.tsx` (section bar, next-not-done, done counter).
- e2e in `e2e/session.spec.ts` (jump around, leave an exercise half done, come back).
