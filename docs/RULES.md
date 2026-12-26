# Logic rules

> **Mobile only, for now.** Side Quest is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

All of these become pure functions in `src/domain/` with unit tests.
Items marked **(assumption)** have not yet been decided by Dito.

## Load
**Calibration** (first 2 sessions of each exercise, including replacement exercises)
- Set 1: 10 reps with a guessed load.
- 5+ reps left in reserve: go up one step.
- 2-4 reps left in reserve: keep it. **(assumption for the number 4)**
- Failed before 8 reps or form breaks: go down one step.
- Reps left not answered (it is optional, FB-033): keep it. **(assumption)**

**Up** (10-12 rep range)
- All sets reach 12 reps with 2+ left in reserve: go up one step (machine 2.5-5 kg; dumbbell 1-2 kg; barbell 2.5 kg in total **(assumption)**), target goes back to 10.
- Reps left is optional (FB-033). A set without an answer is saved as "not answered" and never raises the load. **(assumption, cautious choice)**
- The user can type any weight (FB-035); steps up and down continue from it.

**Down**
- Sharp pain: stop the exercise; next session goes down 20% or swap it.
- Two sessions in a row not reaching 10 reps: go down 10%.
- Low energy / poor sleep: load stays the same, remove 1 set.
- Skipped > 2 weeks: go down 10-20%. Applied when the first session back starts, to every saved load, once. The person can change it back.

Body weight is only for the initial guess and never changes the load afterward.
Start of a set (FB-016): the reps done in the same set last time when the load is the same, otherwise the bottom of the range. A set added last time comes back unless today removes a set.
Sets: week 1 = 2, weeks 2-4 = 3. Rest 60-90 seconds.
Level "Going strong" (FB-003): 3 sets from the first week. **(assumption)** Low energy still removes a set.

## Weak muscles (FB-015) **(assumption)**
A muscle marked "still feels weak" at the finish gets more work, never less, until it is unmarked.
- Its exercises get 1 set on top of the plan. The extra set never stacks.
- If the recommended session has no exercise for it, one is added from the other session (at most one). Focus sessions get the extra set only.
- Nothing extra on a low-energy, very sore, sore-back or short day, and nothing extra for the legs while the knee hurts.

## Levels (FB-003) **(assumption)**
A level changes the starting load and first-week volume, never the exercises of A and B or the warm-up options (`CONTENT.md` "Levels").
| Level | Starting load | First week |
|---|---|---|
| Just starting | Tier 2 (lighter) | 2 sets |
| Getting steady | Tier 1 (heavier) | 2 sets |
| Going strong | Tier 1 (heavier) | 3 sets |
Recommended level by sex keeps the old tier recommendation (male: Getting steady, female: Just starting); always changeable. Calibration and progression rules are the same at every level. Changing level later doesn't touch saved loads.

## Knees
| Condition | Action |
|---|---|
| Sharp, swollen, unstable, or locked | Stop leg training today, continue upper body + core, suggest seeing a doctor |
| Pain 1-3 and not getting worse | Knee-friendly version |
| Pain 4+ with none of the above signs | Stop leg training today **(assumption, cautious choice)** |

The quick check has one "Knee hurts" chip and doesn't ask how bad or what kind (FB-029), so a tap takes the cautious row: stop leg training today. It is saved as score 4 **(assumption)**. The other rows still apply to knee checks saved before and to the first-time screening.
Knee mode ends after 2 sessions without pain; return gradually.

## Back **(assumption, needs Dito's safety sign-off)**
"Back hurts" in the quick check, chosen by Claude on Dito's ask (22 Dec). General caution, not medical advice.
| Condition | Action |
|---|---|
| Back hurts | No carries, no overhead press, no standing or unsupported loading. Exercises flagged `loads_back` give way to a supported stand-in for the same slot (goblet squat becomes the bodyweight squat to bench, cable row a chest-supported row, a carry the dead bug), otherwise they are skipped. Leg press, chest press (machine or barbell), lat pulldown, leg curl, wrist curls, glute bridge, core and cardio stay. No hip thrust. Recumbent bike recommended, rowing hidden. Weights don't go up that session |

It only lasts for that session. Pain spreading down a leg, numbness or weakness are danger signs (below).

## Barbell (FB-019) **(assumption, needs Dito's safety sign-off)**
The app has every main barbell lift, and anyone can pick any of them: in Swap, or with the Barbell and Powerlifting sessions (Dito, 26 Dec).

- Moves that aren't back-safe (`back_friendly: false`: back squat, deadlift, Romanian deadlift, barbell shoulder press, bent-over row, the Smith machine squat, Romanian deadlift and bent-over row, and the hanging knee raise and ab wheel) carry a **"Not safe for back pain"** chip wherever they show up. The person decides.
- They are never recommended: sessions A and B and the Barbell session don't have them.
- On a day when "Back hurts" is tapped, they give way like every move that loads the back ("Back" above). A Powerlifting pick becomes Barbell on a sore back or resting-legs day, and Legs & glutes with a hurt hand.
- Pregnant or breastfeeding: they are not offered. **(assumption, cautious choice)**
- Weights count the bar. The hip thrust starts at bodyweight and its first step up is a 10 kg bar. The bar row stays bodyweight: a lower bar makes it harder.
- Smith machine (FB-044): weights count the plates only, and the smallest is 2.5 kg, so an empty bar can't be logged. The seated Smith press has back support, so it has no chip, but like every overhead press it's left out on a sore back day. The Smith squat has the chip: in a small study the lower back muscles worked as much as in a free squat ([Schwanbeck 2009](https://pubmed.ncbi.nlm.nih.gov/19855308/)).
- Same 10-12 reps as everything else, no low-rep or max attempts.

## Hands **(assumption, needs Dito's safety sign-off)**
The quick check has one "Hand or wrist hurts" chip and doesn't ask which hand (FB-029). It counts as both, and the rule below was already the same for either hand.
| Condition | Action |
|---|---|
| Either hand hurts | No gripping and no leaning on the hands today, on both sides. Exercises flagged `uses_hands` give way to a hands-free stand-in for the same slot (goblet squat becomes the bodyweight squat to bench, a carry the dead bug), otherwise they are skipped. Warm-ups and core moves with `uses_hands` (arm bike, rower, elliptical, bird dog) are hidden. Suggest getting it checked if it's swollen or getting worse |
| Upper body, Chest, Barbell or Powerlifting pick | Becomes Legs & glutes for today |
| Grip & core pick | Becomes Core for today |
| Knee and hand both hurt | Every pick becomes Core: the bridge, dead bug, plank, the core section and cardio are what's left |

Saved per session as `pain_checks` rows `hand_left` / `hand_right`. It only lasts for that session; there is no hand mode.

## Danger signs (the app tells the user to stop and see a doctor)
Pain spreading down the legs, numbness or weakness, chest pain, dizziness, unusual shortness of breath.

## Swapping exercises
- Replacement: same pattern and muscles by default, the whole group, prefer `found` machines. Moves that aren't back-safe are offered with a chip ("Barbell").
- The user can pick another muscle group for today (FB-036): any program exercise or approved replacement of that group, with its own load and target. Same safety filters: quick check, knee mode, no leg group while the legs rest, never an exercise already in today's session. The hip thrust is not offered; it keeps its own "ready" offer. **(assumption)**
- Not found for 2 sessions in a row: offer a permanent swap (`absent`), can be undone.
- Load history attaches to the `pattern`; the load for a new exercise is still calibrated.

## Complete week
- Week = Monday-Sunday, timezone Asia/Jakarta.
- Complete when completed sessions >= target (Dito 3, wife 2).
- A logged class counts the same as a gym session (FB-026, Dito 24 Dec).
- 15 minutes of easy cardio in a day counts too (FB-048, "Walks" below).
- Short sessions count. A "completed" session = the user presses finish after at least 1 weighted exercise. **(assumption)**

## Next session
- The recommendation is the opposite of the last finished A or B, A when there is none. A week with too few days left can change it ("Shorter week" below).
- Focus sessions (FB-024) count for the week but don't move the A/B rotation.

## Shorter week (FB-039) **(assumption)**
When the workouts left this week are more than the days left (today included), every day left is a training day. The recommendation then changes so the days left still cover the whole body:
- **Two or more days left:** Upper body and Legs & glutes on alternating days instead of full body every day, so no muscle works two days in a row. Together they hold every exercise of A and B. It starts with the half that wasn't trained last, Upper body when the last ones were full body.
- **One day left:** full body (A or B) after a rest day, otherwise the half that didn't work yesterday.
- **One extra set** on each main lift of that session (carries stay as planned). A missed workout is about 12 sets, so extra sets go on at most 3 days per missed workout. The extra set never stacks with a weak-muscle set, and it doesn't come back next time.
- No extra set on a low-energy, very sore, sore-back or short day, and none for the legs while the knee hurts. The load rules don't change.
- Nothing changes in the first week of training, after more than 2 weeks off, when already trained today, or when both halves worked yesterday (or in a class within its 2-day window).
- The person's own pick always wins, without the extra sets. The weekly target and what counts as a complete week don't change.

Example: 4 a week, last workout Tuesday, today Saturday. Saturday is Upper body and Sunday is Legs & glutes, each with 4 sets instead of 3.

Why: with the same weekly sets, how often you train matters little ([2019 meta-analysis](https://pubmed.ncbi.nlm.nih.gov/30558493/)), and the common guideline is 48 hours before training the same muscle again ([review](https://www.unm.edu/~lkravitz/Article%20folder/frequency.html)). No source tested moving missed sets to other days, so the numbers are a coaching pick.

## Class day (FB-026)
A class (Muay Thai, yoga, spin, ...) is logged as a whole: type, 10-240 minutes, effort (Easy, Solid, Hard) and body parts worked (Legs, Upper body, Core, or Full body alone). For today or yesterday.
- Counts for the week, the session total and complete-week achievements. Never for load or short-session achievements, and it never moves the A/B rotation, loads, sets or calorie targets.
- Body parts are preset per class type and can be changed: Muay Thai, Boxing, HIIT, Dance = full body; Spin = legs; Yoga, Pilates = core. **(assumption)**
- The next gym session gets a suggestion, never a preselected pick, from classes today or in the 2 days before **(assumption: 24-72 hours of recovery for beginners)**, unless a gym session was finished since:

| Class worked | Suggestion |
|---|---|
| Legs | Upper body |
| Upper body | Legs & glutes (nothing when the knee check says stop legs) |
| Full body, or legs and upper body | The 30-minute version |
| Core only | Nothing (the Big 3 is fine every day) |

A pick that today's quick check rules out is not suggested.

## Walks (FB-048) **(assumption: the numbers are coaching picks)**
A walk, bike or elliptical is a workout of its own. Four levels, 5 easy minutes at each end and a brisk part between ("you can talk, not sing"): 15, 20, 25 and 30 minutes.
- Three walks of at least the level's minutes, not marked Tough, open the next level. A level never goes down. Any length can be picked.
- After a walk marked Tough, or more than 2 weeks off, the app suggests one level easier.
- From 15 minutes in one day it counts as a workout, at every level. Short walks on one day add up. Once per day, and not on a day that already has a gym session or class.
- It never changes loads, sets, the A/B rotation, rest suggestions, "Shorter week" training or food targets. The app shows no calories burned.
- After three good walks at level 4 with no gym session for a week, the 30-minute session is offered. "Not now" keeps it quiet for 4 weeks.

Why 15 to 30: a [12-week beginner plan](https://howdyhealth.tamu.edu/wp-content/uploads/2023/07/12-week-walking-plan-for-beginners.pdf) starts at 15 minutes in total, and five walks of 30 minutes reach the 150 minutes a week adults should aim for ([WHO 2020](https://bjsm.bmj.com/node/121498.full)).

## Quest path (FB-048) **(assumption)**
- Every workout that counts is one step on a path of 12, with stops at 1, 3, 6, 9 and 12. Then a new path starts.
- The first workout after 5 full days without one is a double step. The app never says how long it was.
- The person's own rewards sit at steps 3, 6 and 12 of each path.
- After each workout one true thing shows, the first that fits: a new walk level, longest walk, best load, minutes this week, workouts this week, workouts in total. Never a drop, never a comparison with others.
- Nothing moves the path back except deleting a workout.

## Crowns (FB-054) **(assumption)**
- The crown comes from the total steps of the quest path: leaves at 1, bronze at 6, silver at 12, gold at 24, jewels at 48, royal at 96.
- Time without workouts never changes it. Deleting a workout takes its step back, and the crown follows.
- The castle at the end of the road shows the crown that finishing this road earns. When it earns none, it shows the next crown as a shape.
- When one workout passes several crowns, only the highest is celebrated.
- A crown is private: friends see the avatar without it.

## Session order
- The warm-up always comes first.
- After it, every section (core, each weighted exercise, cardio) can be done in any order (FB-010), and the person can switch sections at any time, even halfway through an exercise: sets already logged stay, and the section can be finished later. Scrollable section tabs at the top of the session, with the progress bar below, jump to any of them; "Next" goes to the first section not done yet, in program order. **(assumption: warm-up stays first)**
- The program order is only the suggestion. Nothing is "out of order".

## ±30-minute session **(assumption)**
3-minute warm-up, core, the first 3 weighted exercises of the program, no cardio.
The 3 are picked from the program order when the session starts, so doing them in another order doesn't change which 3 are in.

## Daily allowance
- BMR (Mifflin-St Jeor): male `10w + 6.25h - 5a + 5`; female `10w + 6.25h - 5a - 161`.
- TDEE = BMR x activity factor (default 1.375) **(assumption)**.
- Allowance = TDEE - 400 **(assumption)**.
- Lower bound: male 1500, female 1200 kcal **(assumption)**.
- Protein: 1.4 g/kg **(assumption)**.
- Recalculate when the weekly average weight changes by >= 2 kg **(assumption)**.
- **Pregnant or breastfeeding: no deficit.** The app suggests consulting a doctor.

## Fuel check (FB-009) **(assumption, needs Dito's safety sign-off)**
Checked every time the food screen reads, so a new weigh-in changes today's number. Only ever makes the plan gentler.
- Low weight: BMI (lower of the latest weigh-in and the latest weekly average) under 18.5 (WHO adult cut-off).
- Fast drop: the weekly average falls by more than 1% of body weight a week, 2 weeks in a row.
- Either one: **no deficit today** (allowance = TDEE, the floor and protein unchanged). The food card says "No cut for now" and that a doctor can help if unsure.
- Never shown as a label or number: no "underweight", no BMI, no red (rule 3). No medical claims.
- Training load does not change (body weight never changes the load). The low-energy alarm keeps working on top.
- Birth year is required; don't use a guessed age.
- These are estimates, not medical advice.

## Low-energy alarm
Load or reps drop 2 sessions in a row AND the 3-day average of logged calories is < 80% of the allowance **(assumed threshold)**: suggest eating or resting. If the food log is empty, just ask; don't draw conclusions.
