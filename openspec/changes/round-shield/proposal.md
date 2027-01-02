# Proposal

## Why
FB-090: "how we gonna gamify the full body split cycle", and then: "You also need to gamify other workout cycle. Such as functional & calisthenics and other if there are available" (2 Jan 2027). Finishing a cycle gives nothing today. Only the full body split and Push & Pull show a round at all; the other packages just move on to the next day.

## What Changes
![Sketch](sketch.png)

- **Every package has a shield.** Each workout of the package paints one part. When all parts are painted, the shield is finished and a new one starts.
- **The shield is the picker on Today.** It replaces the four buttons of the full body split and the two of Push & Pull. Functional, Calisthenics and Aesthetics get it too, so their days can be picked in any order, which they can't be now.
- **Every workout that paints shows it.** One row on the finish moment shows the shield with its new part.
- **The last part finishes it.** The shield fills the screen for about 2 seconds, like a crown. A tap skips it.
- **One shelf for all.** Achievements keeps the finished shields of every package together, with eight emblems in a fixed order: tower, oak, horse, sun, wheel, eagle, lion, dragon. The ones ahead show as shapes. A tap on an earned one shows its package, dates, workouts and sets. From the ninth on, the same eight come again with a gold rim.
- Cycles already finished count from the first day, without a flood of celebrations.

| Package | Parts of the shield | Pick a day on it |
|---|---|---|
| Full body split | Chest, Legs, Back, Arms | yes, as now |
| Functional | Lift, Climb, One side | yes, new |
| Functional split (PR 141) | Push, Climb, Pull, Carry | yes |
| Calisthenics (PR 135), both levels | Push, Pull, All | yes |
| Push & Pull | Push, Pull, Push, Pull | yes, as now |
| Aesthetics: Shoulders & Chest | Width, Thick, Both | yes, new |
| Aesthetics: Legs & Glutes | Glutes, Thighs, Torso | yes, new |
| Full body | any 4 workouts | no, each one is a new mix |
| My plan | any 4 workouts | no, the next day comes by itself as now |

Every shield takes 3 or 4 workouts, so no package is a shortcut. Full body has only two sessions, and My plan can have one day and change at any time, so both count four workouts instead of days.

## What stays
- Every workout is still one step on the road. A shield gives no extra steps, so walkers and package users earn crowns at the same pace.
- The exercises, and what is recommended for the full body split and Push & Pull.
- Walks, sports and classes have no cycle, so no shield. They keep the road, crowns and walk levels.

## Left out on purpose
- **Deadlines and streaks.** An unfinished shield waits, one per package. Nothing fades or resets, so nobody trains through soreness to save one.
- **An emblem per package.** Collecting them all would push people to keep switching packages, which is bad training.
- **Points and random prizes.** The next emblem is always known.
- **"Nothing gained".** Doing a painted day again simply shows no shield row.
- **Friends.** They don't see shields in this version. A feed card needs its own privacy choice.

## Why this should work, and how sure we are
- People speed up as a visible goal gets closer: in [a café study](https://business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal) they bought more often the nearer they were to the free coffee. That is coffee, not exercise.
- Across 16 trials, gamified programs had a small to medium effect on activity, and a much smaller one about 14 weeks after they ended ([JMIR 2022](https://www.jmir.org/2022/1/e26779/)). None of it was about shields or training cycles.
- So it is a coaching pick, to check after four shields: does the day that is usually left for last come sooner? If not, keep the shield as the picker and drop the full-screen moment.

## Order of work
Build after PR 135 (Calisthenics) and PR 141 (Functional split) are merged or dropped: all three change the same picker. A package that isn't there yet is left out, and adding it later is one line of content.

## Capabilities
### New Capabilities
- `round-shields`: the shield of each package while it is open, what finishing it gives, and where finished ones are kept.

### Modified Capabilities
None in `openspec/specs/`. Picking a day in any order is new for the packages without rounds, and is specified here.

## Impact
- `src/content/packages.ts` (parts per package), `src/domain/session/`, `src/features/session/` (picker, plan), `src/features/achievements/` (finish moment, shelf), new icons, `docs/RULES.md`, `docs/CONTENT.md`. Works offline. No database change.
