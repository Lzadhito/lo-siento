# Proposal

## Why
FB-090: "how we gonna gamify the full body split cycle". A finished round (Chest, Legs, Back, Arms) gives nothing today: one line says "Every muscle trained!" and the buttons reset. A reward for the whole round is also a reason to train the muscle a person likes least.

## What Changes
![Sketch](sketch.png)

- **The shield is the picker.** On Today the four buttons of the full body split become a shield with four quarters. A trained muscle is painted, the suggested one is highlighted, and any quarter can be tapped.
- **Every split workout paints.** On the finish moment one row shows the shield with its new quarter.
- **The fourth muscle finishes it.** The shield fills the screen for about 2 seconds, like a crown. A tap skips it.
- **Shields are kept.** Achievements gets a shelf with eight emblems in a fixed order: tower, oak, horse, sun, wheel, eagle, lion, dragon. The ones ahead show as shapes. A tap on an earned one shows its dates, workouts and sets. From the ninth on, the same eight come again with a gold rim.
- Rounds already finished count from the first day, without a flood of celebrations.

## What stays
- Every workout is still one step on the road, whatever the muscle. A round gives no extra steps, so walkers and split users earn crowns at the same pace.
- What makes a round, and what is recommended (`docs/RULES.md` "Muscle rounds").

## Left out on purpose
- **Deadlines and streaks.** An unfinished shield waits. Nothing fades or resets, so nobody trains through soreness to save one.
- **Points and random prizes.** The next emblem is always known.
- **"Nothing gained".** Training a painted muscle again simply shows no shield row.
- **Friends.** They don't see shields in this version. A feed card needs its own privacy choice.
- **Push & Pull** keeps its two buttons. Two workouts per shield would empty the shelf too quickly. A functional split (FB-102) can use the shield later if it has four parts.

## Why this should work, and how sure we are
- People speed up as a visible goal gets closer: in [a café study](https://business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal) they bought more often the nearer they were to the free coffee. That is coffee, not exercise.
- Across 16 trials, gamified programs had a small to medium effect on activity, and a much smaller one about 14 weeks after they ended ([JMIR 2022](https://www.jmir.org/2022/1/e26779/)). None of it was about shields or muscle splits.
- So it is a coaching pick, to check after four rounds: does the muscle that is usually left for last come sooner? If not, keep the shield as the picker and drop the full-screen moment.

## Capabilities
### New Capabilities
- `round-shields`: what a full body split round looks like while it is open, what finishing it gives, and where finished ones are kept.

### Modified Capabilities
None. The rules of a round are unchanged.

## Impact
- `src/domain/session/`, `src/features/session/` (picker), `src/features/achievements/` (finish moment, shelf), new emblem icons, `docs/RULES.md`, `docs/CONTENT.md`. Works offline. No database change.
