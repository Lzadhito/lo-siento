# Design

- **One muscle group.** The new moves are replacements for both carries with pattern `carry`, so swapping, saved loads, calibration and "still feels weak" work as they are.
- **A move can have its own target.** Until now a replacement copied the target of the exercise it replaces, and "timed" meant "a carry". Now `target` on the replacement decides both.
- **No loaded bending or twisting.** The core moves resist arching, turning or leaning, in line with the Big 3.
- **Hard on the lower back:** hanging knee raise and ab wheel use `back_friendly: false`, so they get the same "Not safe for back pain" chip as the heavy barbell lifts.
- **Dead bug first in the list**, because the first one that fits today becomes the stand-in.
- **Grip & core with a hurt hand becomes Core**, since half of it is gripping.
- **Swap has no limit.** The other groups had at most 4 options, so only this one changes.

## Risks / Trade-offs
- [Ten options in one carousel] → core and grip alternate at the start, so the first swipes show both.
- [A phone on an old version doesn't know "grip"] → it shows the recommended A or B for that open session; logged sets are kept.
