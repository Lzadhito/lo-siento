# Proposal

## Why
FB-086: "can you make this app full animation? But only in workout section, do not slow down the flow even with additional animation. The rest is okay". The workout page (`/session`) only pops its cards in and bounces a few controls. Logging a set, resting and finishing a section change without any movement.

## What Changes
Only `/session`. The prototype shows each one.
- **A set logged:** the ✓ stamps in with a ring, the row flashes green, the next row drops into place.
- **kg and reps:** the number rolls up or down with the tap. "Reps left" bounces when picked.
- **Rest and countdown bars:** slide up, drain as the time runs, and the last 3 seconds beat. They slide away when skipped.
- **A section done:** "Done" stamps in, a few bits of confetti, and the person's own avatar hops along the progress bar.
- **Scrolling:** the parts of a card rise in, once, when it first comes into view.
- **Everything done:** "Finish session" breathes gently until it is tapped. The finish moment (FB-080) stays as it is.

## The flow stays as fast
- The tap does its work first; the movement follows and nothing waits for it. No new delay before a save, a rest or a scroll.
- Nothing that moves can catch a tap. A bar that leaves is out of the way at once.
- Movements after a tap are 130 to 620 ms and can overlap, so three quick sets are three quick taps.
- Mostly transform and opacity. The progress bar's fill is the one exception. Photo loops pause while off screen.
- Reduced motion turns all of it off.

## Left out on purpose
New sounds (the timers keep theirs), shaking, and movement on Home, Food, Friends or Today.

## Impact
- `SessionScreen.tsx`, `ExerciseStep.tsx`, `SetSteppers.tsx`, `ScaleRow.tsx`, `WorkTimer.tsx`, `SimpleSteps.tsx`, `styles.css`, and one small motion helper. No new package, no database change.
- The bar with the section tabs gets about 24 px taller, for the avatar.
