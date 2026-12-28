# Design

- **One countdown for the whole session page**, held next to the rest in `SessionScreen`. They share the bottom bar: starting one ends the other.
- **Parts worked out from the start time**, not counted down, so a sleeping phone can't drift.
- **The set logs itself at zero.** Hands are full at that moment. A wrong number can be corrected by tapping the set (FB-042).
- **The countdown aims for today's goal** ("goal 35 sec"). Stopping at last time's number would mean the goal is never reached. The row still shows last time's number for a set checked by hand.
- **A side cut short shortens the other side**, so both get the same.
- **A soft alert** for the start of a move: one beep, and nothing off screen, where the alarm would pause other apps' sound.
- **The screen stays on** for countdowns up to 3 minutes. The warm-up and cardio let it go dark and ring through the alarm.
