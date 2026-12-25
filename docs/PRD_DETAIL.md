# Detailed feature behavior

> **Mobile only, for now.** Side Quest is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

Companion to `PRD.md`. If they differ, this document wins.

## Training
- **F01:** each exercise has one sentence on "why this exercise" (see CONTENT).
- **F02:** there is a "see other angles" button leading to F03.
- **F07:**
  - Machine status in data: `unknown`, `found`, `not_found_yet`, `absent`. There is no mandatory check at the start.
  - The machine picture is shown large with "found" / "not found" buttons. If already `found`, show the user's own gym machine photo.
  - "Not found" opens Swap immediately. The next session still appears with a "try finding it again" tag.
  - "I see a different machine": gallery per body part, tap one that looks similar, shows the exercises it can do, choose to use it today or next session. The machine joins the library; adding photos is optional.
  - A `not_found_yet` machine that is found again becomes the top choice.
  - Manual recognition. **No AI** (already rejected).
- **F08:** for "in use by someone" there are two options: a replacement today, or "do another exercise first" (swap the order).
- **F09:** soreness is an optional 0-5 scale at the end of a session (FB-037); heavy soreness (4-5) makes the next session lighter: remove 1 set, load stays **(assumption)**.

## Food
- **F12:** protein is prioritized; the target adjusts as the weight trend goes down.
- **F13:** AI results appear as components + estimate + range.
- **F19:** include cheap food suggestions before training.

## Consistency
- **F22:**
  - Free text, editable at any time. A "write my own" option is always available.
  - Milestones can be added by the user (e.g. session 25, a load record).
  - Example ideas: workout gear, time for yourself, experiences (date night, padel), wanted item, shared reward.
  - A food reward shows one line of gentle advice and is still accepted.
  - The wife's rewards are private unless she shares them.
- **F23:** baseline is taken on day one.

## Metrics (shown on the "Summary" screen, own data only)
- Main: complete weeks.
- Weight: weekly trend, waist circumference, days logged per week, percentage of free-text entries, percentage of AI results that were corrected.
- Training: percentage of sessions completed, number of "unsure" flags, reasons for Swap, number of machines `found`.
- Guards: back/knee complaints, heavy soreness, load trend during a deficit.

## Problems to features
| Problem (from the PRD Problem list) | Features |
|---|---|
| P1-P3 don't know what to do | F01, F31, F32 |
| P4, P27 form | F02, F03 |
| P5, P6 load, sets, reps | F05, F06 |
| P7, P8 no coach | F02, F11, F33 |
| P9 two people, different bodies | F04 |
| P10, P12, P22 safety | F09, F10 |
| P11 long sitting | training program, F36 |
| P13 low energy during a deficit | F12, F19 |
| P14, P25, P26 cheap and practical food | F15, F16, F17 |
| P15, P19, P20 results and rewards | F18, F21, F22, F23, F30 |
| P16, P17 time and consistency | F20, F21, F24 |
| P18 poking friends | F27-F29 (**not in 4 Jan**) |
| P21, P23, P30, P31 machines and boredom | F07, F08, F38 |
| P24 focus for the day | F31 (**not in 4 Jan**) |
| P28, P29 random eating | F13, F14 |
