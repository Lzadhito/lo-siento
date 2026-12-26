# Design

## The walk
- 15 minutes is a common first week: a [12-week beginner plan adapted from NHLBI](https://howdyhealth.tamu.edu/wp-content/uploads/2023/07/12-week-walking-plan-for-beginners.pdf) starts at 15 minutes in total, 3 days a week, with slow walking around a brisk part that grows. It reaches 40 minutes, 5 days a week.
- We stop at 30 minutes. Five of those reach the 150 minutes a week adults should aim for ([WHO 2020](https://bjsm.bmj.com/node/121498.full)).
- Moving up on three good walks instead of a week number suits people who come irregularly. At 2 walks a week level 4 opens in week 5, at 3 a week in week 4.
- "Brisk" means you can talk but not sing. No speed or heart rate to look up.

## Does gamification work? A critical look
| Idea | Evidence | Decision |
|---|---|---|
| Games in general | Small to medium effect on activity ([16 studies](https://www.jmir.org/2022/1/e26779/)) | Use it, expect a push and not a cure |
| Visible progress to a close goal | People speed up as a reward gets near ([Kivetz 2006](https://business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal), a coffee card, not exercise) | **Keep:** path with near stops |
| Bonus for coming back | Best of about 54 programs with 61,293 gym members: 27% more visits. It used small money-like points ([Penn](https://penntoday.upenn.edu/news/wharton-study-best-ways-boost-workout-habits)) | **Keep:** double step |
| Levels | Weak alone | **Keep only as real minutes walked** |
| Enjoying it now | Predicts sticking with it ([summary](https://www.chicagobooth.edu/review/2016/july/achieve-long-term-goals-focus-short-term)) | **Keep:** "How did it feel?" steers the level |
| XP | A number that means nothing by week three (our judgment) | **Cut** |
| Sticker album | 24 drawings for a novelty that likely fades (our judgment) | **Cut** |
| Leaderboard | Raised steps in an [office trial](https://www.eurekalert.org/news-releases/875642), but may only motivate people who are already active ([paper](https://arxiv.org/pdf/2301.02767)) | **Cut** |
| Daily streak | One missed day ends it, and rule 3 bans it | **Cut** |

Read from abstracts and summaries. In the gym trial only 8% of programs still had an effect after they ended, so the path keeps going after 12.

Our own coaching picks, not from a study: three walks per level, stops at 1, 3, 6, 9 and 12, and 5 days for the double step. "How did it feel?" left empty is saved as Good.

## Decisions
- **D1 A walk is a `class_logs` row** with `class_type` walk, bike or elliptical and body part legs. It reuses sync, privacy, the calendar, edit and delete. Shortest entry stays 10 minutes, and entries on one day add up.
- **D2 A walk never changes strength training.** It is left out of "rest the legs" suggestions and of what counts as trained in "Shorter week". It does count for the week total.
- **D3 One per day.** Walking counts once a day, and not on a day that already has a gym session or class.
- **D4 A gym session with no weighted set** offers to save the cardio as a walk.
- **D5 Levels never go down.** After a hard walk or more than 2 weeks off, the app suggests an easier one; the level stays.
- **D6 Path and win line are worked out from history.** Same on every phone, offline, no table. Past workouts fill the path quietly on first launch.
- **D7 One moment at a time.** Step, stop, achievement and own reward share the existing reward dialog.
- **D8 The timer uses the start time,** so it stays right with the screen locked. A phase change can't be announced while locked; the plan is shown up front.

## Guardrails
- No words about days away, nothing lost, no calories burned, no effect on food targets.
- The timer shows the existing stop signs (chest pain, dizziness, unusual shortness of breath). "Knee hurts" keeps the walk flat and easy. Celebrations respect reduced motion.

## Is it working?
Four weeks after launch, compare workout days per week with the four weeks before, on the person's own phone. If they didn't go up, change or remove the path instead of adding more game on top.

## Risks
- A 15-minute walk fills one workout of everyone's weekly target, also for people who lift. This is the owner's call.
- The strongest reward is the one people write themselves. Without one, the path is weaker, so setup asks for the first.
