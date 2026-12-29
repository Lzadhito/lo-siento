# Proposal

## Why
FB-079: "how to make every session completion feels very rewarding?" Two questions came before the reward and two more after it. The reward was a silent popup with the avatar already on its new step, and most days it said "3 workouts so far". The demo was approved on 29 Dec ("holy love it! [...] Complete it and merge it").

## What Changes
- Finishing asks nothing. "Finish session" saves the workout and the reward comes at once, on the whole screen.
- The avatar hops from its old step to the new one and lands with a sound, a vibration (where the phone has it) and confetti. A tap skips ahead.
- One true win shows big ("Leg press, 42.5 kg, your best yet"). A sport or a class shows its own minutes. Under it: this week's dots, new levels, unlocks, treats, and what is next.
- A crown first fills the screen, then the rest follows.
- After a gym session the buttons are "Back home" and "Tune next workout". The second opens the "Nice work" screen with all four optional questions, the next weights and the recap.
- The sound follows the switch in Settings, now called "Sound and vibration".

## What stays
- What counts as a step, a crown or a treat. Unlocks and Together days without a workout keep the small dialog.
- Offline, private, no new data. Reduced motion shows the end at once, with the sound.

## Left out on purpose
Points, streaks and random prizes. More game features went with less intention to exercise in one [survey of 632 students](https://pmc.ncbi.nlm.nih.gov/articles/PMC12554716/) (one moment in time, intention only).

## Impact
- `RewardMoment.tsx`, new `FinishMoment.tsx`, `FinishStep.tsx`, `SessionScreen.tsx`, `Road.tsx`, `alerts.ts`, `styles.css`. No database change.
- Soreness is now one tap further away, so it may be answered less often. Heavy soreness still takes one set off the next session when it is.
