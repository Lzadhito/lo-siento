# Design

## The rules in one table
"Top" is 12 reps when the next step is up to 15% of the load, 15 up to 25%, 20 up to 40%, and 25 above that.

| What happened | Next |
|---|---|
| Every set at the top, 2+ left on every set | Up one step next session |
| Every set at the top, some sets not answered, none under 2 left | Up after two such sessions in a row at the same weight |
| Every set at the top, a set with 0-1 left | Stay, same goal |
| Not every set at the top | Stay, goal is 1 more rep on up to two sets |
| First session after an increase | 8 reps or more is fine |
| Best set under 8 reps, two sessions in a row | Down 10% (was: under 10) |
| Sharp pain, 2+ weeks off | As today: down 20%, down 10% |

Within a workout, after a set:

| Set | Next set |
|---|---|
| Under 8 reps, or form broke (asked in the first 2 sessions) | Down one step |
| Top reps with 5+ left (first 2 sessions: 10 reps with 5+ left) | Up one step, once per exercise per workout, except in the first 2 sessions when the step is up to 15% |
| Anything else, or not answered | Same |

## Decisions
- **Reps first, then weight.** Adding reps and adding weight work about equally well over 8 weeks ([trial, 43 trained adults](https://peerj.com/articles/14142)), so beginners get many small wins before a jump. The trial did not test the two combined.
- **About 5% a step.** The [2009 ACSM position stand](https://pubmed.ncbi.nlm.nih.gov/19204579/) gives 2-10% once someone does 1-2 reps over the target. The 2026 update still recommends progressive training; whether it keeps that percentage could not be checked.
- **The top reps are arithmetic.** With the common Epley estimate, 12 reps with 2 left supports about 8 reps at 16% more weight, and 15 reps with 2 left about 8 reps at 24% more. The plan stopped at 15 reps, but a simulated 12 weeks on a 5 kg machine kept jumping up and falling back, because 5 to 7.5 kg is 50%. Hence 20 and 25 for the biggest jumps.
- **Without an answer, wait one more session.** Two sessions at the top is evidence that doesn't need a tap. People also tend to guess too few reps left ([pooled studies](https://sportrxiv.org/index.php/server/preprint/view/67), preprint), so an answer of 2 is on the cautious side. Moves that aren't back-safe never go up without an answer.
- **The goal is text, not the prefilled number.** The rows still start at last time's reps (FB-016). Prefilling the goal would log reps nobody did when ✓ is tapped quickly.
- **Working weight with per-set kg.** The heaviest weight used for at least 2 sets, otherwise the last set's. Only sets at that weight decide "up", and there must be 2, so a lighter last set doesn't pull the weight down and one lucky heavy set doesn't push it up.
- **The person wins.** A weight set by hand is never overwritten in that workout. The next session continues from what was lifted.
- **Computed from logged sets**, so nothing new is stored and corrections (FB-042) count.

- **Numbers, no explanations** (Dito, 26 Dec, after seeing the first version). The card shows last time and the goal, the finish shows old and new weight. This replaces the reasons from `session-guide-cooldown`. The rest bar already names the next set's weight, so a set-to-set change is visible.

## Steps
| Equipment | Smallest step | Example |
|---|---|---|
| Machine | 2.5 kg | 20 → 22.5, 100 → 105 |
| Dumbbell under 10 kg | 1 kg | 4 → 5 |
| Dumbbell from 10 kg | 2 kg | 10 → 12 |
| Barbell, Smith machine | 2.5 kg in total | 40 → 42.5 |

The step is 5% rounded to the smallest step, and at least one of them. The − and + buttons move by the smallest step.

## Carries
Goal is 5 seconds more. At 10 seconds over the target on every set, two sessions in a row, the weight goes up one step and the time returns to the target. Holds without weight are left alone.

## Risks / Trade-offs
- [Every number here is a coaching pick or an estimate] → marked **(assumption)** in RULES.md, one line each in LAUNCH.md, all in `constants.ts`.
- [A gym without 1 kg dumbbell steps] → type the weight that is there; the next step continues from it.
- [Holding increases while pregnant or breastfeeding is new] → cautious choice, needs Dito's sign-off. Weights can still be changed by hand.
- [Fast tapping logs last time's reps] → the weight stays put, never goes up wrongly.
- ["Reps left not answered" in `p1-workout-screen` says no answer never raises the load] → this change replaces it; archive `p1-workout-screen` and `session-guide-cooldown` first.
