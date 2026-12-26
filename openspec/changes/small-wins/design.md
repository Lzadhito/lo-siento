# Design

## What the research says, and what we take from it
| Finding | Used for |
|---|---|
| Rewards felt right away predict sticking with exercise better than long-term benefits ([Woolley and Fishbach, summary](https://www.chicagobooth.edu/review/2016/july/achieve-long-term-goals-focus-short-term)) | Celebration at minute 5 and a sticker each time |
| In a trial with 61,293 gym members, the best of about 54 programs gave a tiny bonus for coming back after a missed visit: 27% more weekly visits. Only 8% of programs still had an effect after they ended ([Penn](https://penntoday.upenn.edu/news/wharton-study-best-ways-boost-workout-habits), [CMU](https://www.cmu.edu/dietrich/news/news-stories/2021/megastudy-exercise.html)) | Bonus for coming back. Stickers don't stop after the first weeks |
| New gym members build a habit through consistency, simple routines and enjoying it; about 4 visits a week for 6 weeks was the minimum ([Kaushal and Rhodes 2015](https://pubmed.ncbi.nlm.nih.gov/25851609/)) | Small and often: a 5-minute walk counts |
| Some activity is better than none ([WHO 2020](https://bjsm.bmj.com/node/121498.full)) | A low bar is honest |
| Gamified programs raise activity by a small to medium amount ([Mazeas 2022](https://www.jmir.org/2022/1/e26779/)) | Expect a push, not a cure |
| Expected, tangible rewards can wear down enjoyment ([Deci, Koestner and Ryan 1999](https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf)) | Playful surprises and "how did it feel?", no money or points to spend |

These are read from abstracts and summaries. The numbers below (5 minutes, 5 days, 24 stickers, slots at 3, 6 and 12) are coaching picks, not from a study.

## Decisions
- **D1 A walk is a `class_logs` row** with `class_type` walk, bike or elliptical, effort "easy" and body part legs. It reuses sync, privacy, the calendar, edit and delete. Alternative: a new table, which repeats all of that for the same fields.
- **D2 A walk never changes strength training.** It is left out of "rest the legs" suggestions and of what counts as trained in "Shorter week", because an easy walk needs no recovery day. It does count for the week total.
- **D3 One per day.** A walk counts once a day, and not on a day that already has a gym session or class. Ten short walks can't fill a week in one day.
- **D4 Finishing a gym session with no weighted exercise** offers "Walked or did cardio? Save it as a walk" with the minutes, so that route pays out too.
- **D5 Stickers are worked out, not stored.** The nth workout day gives the nth sticker of an order shuffled by profile id. Same on every phone, works offline, no table. "Seen" stays on the phone, as for achievements. Past workout days fill the album quietly on first launch.
- **D6 One moment at a time.** Sticker, achievements and own reward share the existing reward dialog, so a workout ends in one celebration, not three.
- **D7 The timer uses the start time,** so it stays right with the screen locked. It can't pop up while the phone is locked; the celebration shows when the screen is next on.

## Guardrails
- No daily streaks, nothing lost, no words about days away (rule 3).
- No rarity, no empty draw, nothing to buy: a surprise, not a slot machine.
- No calories burned, and rewards never touch the food targets: exercise doesn't pay for food.
- The timer shows "Easy enough to talk" and the existing stop signs (chest pain, dizziness, unusual shortness of breath). Celebrations respect reduced motion.

## Risks
- The novelty fades. The gold round and own rewards help; check after 4 weeks whether workout days went up.
- A 5-minute walk counts as much as a full session for everyone's weekly target. This is the owner's call.
