# Logic rules

> **Mobile only, for now.** Side Quest is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

All of these become pure functions in `src/domain/` with unit tests.
Items marked **(assumption)** have not yet been decided by Dito.

## Load
Reps first, then weight (FB-045). Every number here marked **(assumption)** is a coaching pick. The app shows last time, the goal and the weights, with no explanations (Dito, 26 Dec).

**Calibration** (first 2 sessions of each exercise, including replacement exercises)
- Start with a guessed load, 10 reps.
- After any set but the last: 10 or more reps with 5+ left goes up one step for the next set, under 8 reps or broken form goes down one step, anything else keeps it. When a step is more than 15% of the load, it goes up at most once a day. **(assumption)**

**Goal**
- Same weight as last time: 1 more rep on up to 2 sets that are below the top. **(assumption)**
- After an increase: 8 reps or more. After the weight went down: 10 or more.
- The goal is only text. The set rows start at last time's reps, so nothing is logged that wasn't done.

**Up**
- The top depends on the size of the next step, so about 8 reps are left after the jump (Epley estimate) **(assumption)**:

| Next step is | Top reps on every set |
|---|---|
| up to 15% of the load | 12 |
| up to 25% | 15 |
| up to 40% | 20 |
| more | 25 |
| first weight on a bodyweight move | 15 |

- Every set at the top with 2+ left: up one step next session.
- Every set at the top, but reps left not answered on some (it is optional, FB-033): up after two such sessions in a row at the same weight. **(assumption)**
- Every set at the top with 0-1 left on one: same weight.
- Moves that aren't back-safe only go up when reps left was answered. **(assumption, cautious choice)**
- At least 2 sets at that weight. The app never adds the first kilos to the incline push-up, band pulldown, ball leg curl, the standing and single-leg calf raise, the side leg raise, the band inner thigh pull, or the toe raises.

**Steps**
- About 5% of the load, rounded to the smallest step, and at least one of them: machine 2.5 kg, barbell 2.5 kg in total, dumbbell 1 kg under 10 kg and 2 kg from there **(assumption)**. ACSM's 2009 position stand gives 2-10%.
- The - and + buttons move by the smallest step. Any weight can be typed (FB-035); steps continue from it.

**Set to set** (after the first 2 sessions)
- Under 8 reps: the next set goes down one step.
- Top reps with 5+ left: up one step, once per exercise per day.
- A weight set by hand is never changed that day.

**Which weight counts** (every set has its own, FB-046)
- The heaviest one used for at least 2 sets, otherwise the last set's. A lighter last set doesn't lower the next session. While calibrating, a heavier last set counts. **(assumption)**
- A checked set can be corrected during the session (FB-042). The sets still to log follow a corrected weight only when it was the last logged set and the weight wasn't changed since; the corrected set is judged again. **(assumption)**
- A change to a set's weight also goes to the sets after it, up to one that was changed itself. **(assumption)**

**Carries and the plate pinch**
- Goal: 5 seconds more. 10 seconds over the target on every set, two sessions in a row: up one step, and back to the target time. **(assumption)**

**No increases** (by hand is always possible)
- Low energy, sore back, squat, leg curl, calf, outer hip, inner thigh and shin moves while knee mode is on, an exercise stopped for pain, and while pregnant or breastfeeding **(assumption, needs Dito's safety sign-off)**.

**Down**
- Sharp pain: stop the exercise; next session goes down 20% or swap it. Also in the first 2 sessions and on a low-energy or sore-back day.
- Best set under 8 reps, two sessions in a row: go down 10%. Not on a low-energy or sore-back day.
- Low energy / poor sleep: load stays the same, remove 1 set.
- Skipped > 2 weeks: go down 10-20%. Applied when the first session back starts, to every saved load, once. The person can change it back.

Body weight is only for the initial guess and never changes the load afterward.
Start of a set (FB-016): the reps done in the same set last time when the load is the same, otherwise the bottom of the range. A set added last time comes back unless today removes a set.
Sets: week 1 = 2, weeks 2-4 = 3. Rest 60-90 seconds.
A rest that ends chimes and vibrates (FB-070), and so does each part of a walk. Off screen it is one short beep, so other apps' sound carries on (FB-092). Never when it was skipped or the person comes back later.
**Timed moves (FB-074):** 5 seconds to get ready or to switch sides **(assumption)**, then a countdown to today's goal. The end logs the set with the seconds of one side and starts the rest. Ended early, it logs the seconds done, and the other side gets the same time.
Level "Going strong" (FB-003): 3 sets from the first week. **(assumption)** Low energy still removes a set.

## Rep goals with no weight (FB-093) **(assumption)**
Incline push-up, the calisthenics moves, bar row, assisted pull-up, ball leg curl and single-leg calf raise have no weight the app adds. Their goal is one more rep than last time in the first sets below the top of the target. Once every set is at the top, the exercise shows one next step (a lower bench, a lower bar). Held on the same days weights are held.

## Body weight (FB-050)
- Asked on Today with every workout, always optional, and saved when the session or a class is saved. It can also be saved on Profile and on the Weight page. One value per day: the last one wins.
- The last weight is only a hint in the field. It is never saved unless the person enters it.
- 30 to 250 kg, kept to 0.1 kg. The chart has one point per day and names that week's average next to it.
- A change is a number, never good or bad. It never changes training load; the food allowance reads it ("Daily allowance").

## Lifting progress (FB-050)
- Every weighted exercise records kg per set, also the glute bridge and the bar row. Those two start at "Body" and the app never adds weight to them; the person can. Warm-up, core holds, the core and hanging moves done on the floor or a bar (plank, dead bug, dead hang, hanging knee raise, ab wheel), cardio and stretches have no weight.
- The chart has one point per day (Asia/Jakarta): the heaviest set of that exercise. Only finished sessions count.
- An exercise that never had a weight shows its best reps (seconds for carries). Once it has one, the days before count as 0 kg.
- A lighter day is shown as a number, never commented on.

## Strength levels (FB-075) **(assumption)**
The app never says "level" (owner, FB-107): a muscle shows the kg and reps of the set behind it, and the road shows kg. Levels below are only the internal 10% steps that decide when a muscle got stronger.

One level each for legs, glutes, chest, back, shoulders and arms, on Profile and above the sets in the workout.
- A set scores kg x (1 + reps / 30), with at most 25 reps. Level 1 is 10 reps at the move's Tier 2 start (`CONTENT.md`), 4 kg for a dumbbell move and 10 kg for a barbell move that start at bodyweight. Each 10% more is one level.
- Each workout counts with its second-best set of a move, so one lucky set or a typo makes no level.
- The muscle has the level of its best main move. Side raises, calves, hips, shins, shrugs, carries, core, and moves the app never adds weight to have none.
- A level never goes down. Only correcting or deleting a set changes it back.
- The road shows the weights ahead that each give a higher level, without dates. In the workout, no next weight shows on a "No increases" day, nor on a move that doesn't hold the level.
- Levels never change the weights or goals above. Friends see them on your profile and when one goes up, only while progress is shared (FB-083). They never see the next weight.

## Progress on Profile (FB-053)
- Profile opens on Progress: workouts so far, complete weeks, body weight, lifting and the summary. Home keeps the road, this week, the calendar and the plan.
- Friends see nothing of it unless "Friends can see my progress" is on: then workouts so far, strength levels and the heaviest set per exercise per day of the last 365 days. "Body weight too" is a second choice that only counts while the first is on, and goes off with it. Progress starts on for new profiles (FB-083, 29 Dec) and stayed as it was for those from before; body weight starts off.
- Never shown to friends: the week map, the weekly target, food, waist, pain, soreness, notes, swaps and the summary. Time away shows only as described under Friends (FB-083).
- The shared picture (FB-067) is made on the phone and holds no name, body weight or exercise. It shows workouts, a square per day (per week past 26 weeks), and up to three numbers, for all time, this month or picked days:
  - Weeks in a row: the longest run of complete weeks. A week belongs to the range that has its Thursday.
  - Time moving: gym sessions, classes and walks. A gym session over 180 minutes was left open, so it ends at its last set **(assumption)**.
  - Kg lifted: kg x reps as logged, without carries and holds.
  - A number that is 0, or a run of one week, is left out.

## Too easy (FB-052) **(assumption)**
After a workout the person can mark exercises that felt too easy. It counts once, for the next time that exercise is done.
- Up one step when every set at the working weight had 10 or more reps, with at least 2 such sets and a step of at most 15% of the load.
- Otherwise one more set: bigger steps, carries, holds, and moves the app never adds weight to.
- "No increases" still holds the weight. A set with 0-1 reps left, or an unanswered one on a move that isn't back-safe, keeps it too. These get the set instead.
- The set follows the safe days of "Weak muscles" below and never stacks with another extra set.
- Not asked for an exercise stopped for pain or going down in weight. Nothing on top when the weight already goes up.

"What do you want to train next?" (Upper body, Chest, Arms, Legs & glutes, Core) opens Today on that session, once. It counts as the person's own pick: the quick check can still change it, and it doesn't move the A/B rotation.

## Weak muscles (FB-015) **(assumption)**
A muscle marked "still feels weak" at the finish gets more work, never less, until it is unmarked.
- Its exercises get 1 set on top of the plan. The extra set never stacks.
- If the recommended session has no exercise for it, one is added from the other session, or the first move on the list for muscles that A and B don't have (at most one). From the second week, muscles that A and B miss come in through "Full body mix" instead. Focus sessions get the extra set only.
- Nothing extra on a low-energy, very sore, sore-back or short day, and nothing extra for the legs while the knee hurts.

## Levels (FB-003) **(assumption)**
A level changes the starting load and first-week volume, never the full body mix or the warm-up options (`CONTENT.md` "Levels").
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

Leg training means squat, leg curl, calf, outer hip, inner thigh and shin moves; the glute bridge stays **(assumption)**.

The quick check has one "Knee hurts" chip and doesn't ask how bad or what kind (FB-029), so a tap takes the cautious row: stop leg training today. It is saved as score 4 **(assumption)**. The other rows still apply to knee checks saved before and to the first-time screening.
One-legged moves (step-up, split squat) become the bodyweight squat to bench while knee mode is on (FB-063). **(assumption, cautious choice)**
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
- Weights count the bar. The hip thrust starts at bodyweight and its first step up is a 10 kg bar. The bar row starts at bodyweight and the app never adds weight to it: a lower bar makes it harder.
- Smith machine (FB-044): weights count the plates only, and the smallest is 2.5 kg, so an empty bar can't be logged. The seated Smith press has back support, so it has no chip, but like every overhead press it's left out on a sore back day. The Smith squat has the chip: in a small study the lower back muscles worked as much as in a free squat ([Schwanbeck 2009](https://pubmed.ncbi.nlm.nih.gov/19855308/)).
- Same 10-12 reps as everything else, no low-rep or max attempts.

## Hands **(assumption, needs Dito's safety sign-off)**
The quick check has one "Hand or wrist hurts" chip and doesn't ask which hand (FB-029). It counts as both, and the rule below was already the same for either hand.
| Condition | Action |
|---|---|
| Either hand hurts | No gripping and no leaning on the hands today, on both sides. Exercises flagged `uses_hands` give way to a hands-free stand-in for the same slot (goblet squat becomes the bodyweight squat to bench, a carry the dead bug), otherwise they are skipped. Warm-ups and core moves with `uses_hands` (arm bike, rower, elliptical, bird dog) are hidden. Suggest getting it checked if it's swollen or getting worse |
| Upper body, Chest, Arms, Barbell or Powerlifting pick | Becomes Legs & glutes for today |
| Grip & core pick | Becomes Core for today |
| A package session (FB-063) | Becomes Legs & glutes for today, and stays due |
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
- With a package picked (FB-063), the recommendation is the session after the last finished one of that package, the first when there is none. Other workouts and days off don't move it, and A and B keep their own turn. A shorter week can still recommend Upper body or Legs & glutes for a day; the package waits.
- **Muscle rounds** (FB-089), for the full body split (Full body split, `upper_lower`) instead of "the session after the last": each session is one muscle (Chest, Legs, Back, Arms). The recommendation is the next muscle after the last trained one that isn't done this round. Any muscle can be picked, also a done one. A round is done when all four were trained, then a new one starts. A muscle counts once its finished session has a logged set. A shorter week doesn't change this recommendation. Single days under "Just today" don't count. Push & Pull (`push_pull`) uses the same rounds with Push and Pull, not each day. Functional split (`functional_split`) uses them with Push, Climb, Pull and Carry.
- **A split day that doesn't fit today waits** (Full body split and Functional split) **(assumption)**: with fewer than 3 moves left after the quick check, the day can't be picked and isn't marked done. The next untrained day that fits is recommended, otherwise a trained one that fits.
- A move marked for 2 sets gets no more than 2 on a normal day. More than 2 weeks since the last workout: 2 sets of everything that day.
- Functional (`functional`) and Functional split, first 4 weeks from the first finished session of either (workouts from the old Gentle strength count): 10-12 rep moves ask for 12-15 and no weight goes up by itself.

## Fixing a finished workout (FB-108) **(assumption)**
- A finished workout can be corrected (kg, reps, add or remove a set) or deleted.
- The saved load follows only when the change alters what the finished sessions give for that exercise under the "Load" rules. Otherwise a weight set by hand stays. The break easing still applies.
- An added set has no "reps left" answer, so by itself it never raises a weight.
- Deleting keeps the pain checks: knee and back care still read them.

## Full body mix (FB-073) **(assumption)**
The recommended full body session is a new mix each time. A and B still take turns and set the muscles; lists are in `CONTENT.md` "Full body mix".
- **Same muscle, another move:** each slot takes the move that waited longest, one never done first. Any finished session counts, focus sessions too. A move swapped away that day has had its turn.
- **Seven moves**, the last one or two at 2 sets. Nothing is added on top, except for a weak muscle the day doesn't train.
- A move that the quick check or knee mode rules out, or whose machine is absent, loses its turn to one that fits. With none that fits, the first of the list follows the usual stand-in or skip rule.
- Each move keeps its own weight and progress. A swap for good stands in whenever that move's turn comes.
- An open session keeps its mix until it is finished.
- Focus sessions, packages and the shorter week's Upper body and Legs & glutes keep their fixed lists.

## Shorter week (FB-039) **(assumption)**
When the workouts left this week are more than the days left (today included), every day left is a training day. The recommendation then changes so the days left still cover the whole body:
- **Two or more days left:** Upper body and Legs & glutes on alternating days instead of full body every day, so no muscle works two days in a row. Together they hold every exercise of A and B, plus the calf raise, the curl and the triceps pushdown. It starts with the half that wasn't trained last, Upper body when the last ones were full body.
- **One day left:** full body (A or B) after a rest day, otherwise the half that didn't work yesterday.
- **One extra set** on each main lift of that session (carries stay as planned). A missed workout is about 12 sets, so extra sets go on at most 3 days per missed workout. The extra set never stacks with a weak-muscle set, and it doesn't come back next time.
- No extra set on a low-energy, very sore, sore-back or short day, and none for the legs while the knee hurts. The load rules don't change.
- Nothing changes in the first week of training, after more than 2 weeks off, when already trained today, or when both halves worked yesterday (or in a class within its 2-day window).
- The person's own pick always wins, without the extra sets. The weekly target and what counts as a complete week don't change.

Example: 4 a week, last workout Tuesday, today Saturday. Saturday is Upper body and Sunday is Legs & glutes, each with 4 sets instead of 3.

Why: with the same weekly sets, how often you train matters little ([2019 meta-analysis](https://pubmed.ncbi.nlm.nih.gov/30558493/)), and the common guideline is 48 hours before training the same muscle again ([review](https://www.unm.edu/~lkravitz/Article%20folder/frequency.html)). No source tested moving missed sets to other days, so the numbers are a coaching pick.

## No fixed days (FB-058) **(assumption)**
Training days are optional in onboarding, for people without a routine yet.
- No days picked: the weekly goal starts at 2 (`FLEXIBLE_SESSIONS_PER_WEEK`), the least muscle training per week that [WHO 2020](https://bjsm.bmj.com/node/121498.full) advises. It can be changed in Profile. With days picked, the goal is their number.
- Home shows "X of Y days this week" (FB-100): days with anything that counts, so two workouts on one day are one day. Y is the weekly goal.
- Until the week is done, it names the next good day: today, or the day after one rest day when the last workout was today or yesterday. It is a hint, any day still works.
- No weekdays are set or shown on Home. Days can be picked only for reminders (Settings), and they repeat every week.
- It never says anything about days that went by.

Why: in a field experiment with 2,508 people, paying for gym visits on any day built a longer-lasting habit than paying for visits in a fixed window ([Beshears et al. 2021](https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.2020.3706)), and progress that is visible toward a goal tends to speed people up as they get close ([goal-gradient](https://business.columbia.edu/insights/chazen-global-insights/goal-gradient-hypothesis-resurrected-purchase-acceleration)). The wording is our own pick.

## Today's activity (FB-056)
- "Start today's session" is the one way in. The activity picker on top of Today starts on Workout, or on the first pick of a person who came only for sports (FB-077).
- Side quests (FB-077): at least one of the gym and the sports is picked in onboarding. They decide what Home offers and what leads the picker, never what counts. Without the gym no level is asked; the recommended one is saved for later. Back and knee problems are asked of everyone.
- Walk, bike and elliptical follow "Walks" below. A sport or a class follows "Class day": the same rules, logged on Today for today.
- An unfinished gym session hides the picker. A running walk takes the whole page until it is saved or left, and leaving takes two taps.

## Class day (FB-026)
A class (Muay Thai, yoga, spin, ...) is logged as a whole: type, 10-240 minutes, effort (Easy, Solid, Hard) and body parts worked (Legs, Upper body, Core, or Full body alone). For today or yesterday.
- Counts for the week, the session total and complete-week achievements. Never for load or short-session achievements, and it never moves the A/B rotation, loads, sets or calorie targets.
- Body parts are preset per class type and can be changed: Muay Thai, Boxing, HIIT, Dance, Padel, Tennis, Badminton, Swimming, Basketball = full body; Spin, Running, Football = legs; Yoga, Pilates = core. **(assumption)**
- The next gym session gets a suggestion, never a preselected pick, from classes today or in the 2 days before **(assumption: 24-72 hours of recovery for beginners)**, unless a gym session was finished since:

| Class worked | Suggestion |
|---|---|
| Legs | Upper body |
| Upper body | Legs & glutes (nothing when the knee check says stop legs) |
| Full body, or legs and upper body | The 30-minute version |
| Core only | Nothing (the Big 3 is fine every day) |

A pick that today's quick check rules out is not suggested.

## Walks (FB-048) **(assumption: the numbers are coaching picks)**
A walk, bike or elliptical is a workout of its own. Four levels, a 5-minute easy warm-up, a brisk part and a 5-minute easy cool-down ("you can talk, not sing"): 15, 20, 25 and 30 minutes.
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
- After each workout one true thing shows, the first that fits: a new walk length, longest walk, best load, minutes this week, a sport's or class's own minutes, workouts this week, workouts in total. Never a drop, never a comparison with others.
- The finish moment (FB-080) looks the same after a gym session, a walk or a sport. A normal step takes about 2 seconds, a treat and a crown get more. No points, no random prizes. It asks nothing: how sore, what was too easy, what still feels weak and what to train next are optional and come after it.
- Nothing moves the path back except deleting a workout.

## Day streak (FB-096) (owner, 2 Jan)
- Only on the story picture of a finished session.
- Each day with a workout that counts adds 1. Two workouts on one day are one day. Weeks start on Monday (Asia/Jakarta).
- Earlier weeks count back while each reached the weekly goal; rest days never break it. This week's days count as they happen.
- After a week below the goal it starts again from the next training day. The app never says a streak ended.
- The current goal is used for every week, so changing it changes the count. **(assumption)**

## Crowns (FB-054) **(assumption)**
- The crown comes from the total steps of the quest path: leaves at 1, bronze at 6, silver at 12, gold at 24, jewels at 48, royal at 96.
- Time without workouts never changes it. Deleting a workout takes its step back, and the crown follows.
- The castle at the end of the road shows the crown that finishing this road earns. When it earns none, it shows the next crown as a shape.
- When one workout passes several crowns, only the highest is celebrated.
- A crown shows to friends only on your profile, and only while progress is shared (FB-083). Elsewhere they see the avatar without it.
- The same goes for achievements: earned ones only, without dates, never the food ones or what is still ahead. The phone saves both on the profile after a sync, and clears them when progress sharing goes off.

## Friends (FB-049) **(assumption)**
Product picks, not from a study. In `src/domain/friends/`, `claim_friend_push` and `together_days`.
- Home shows at most one friends card: a clap first, then a question for today, then an answer to mine, else the newest thing to cheer or answer. A friend's workout shows there for 2 days, a high five to answer for 7 days, a clap for 3 days and once per phone.
- The red dot on Friends in the bottom bar means something needs an answer: a question or poke, an invite to train, a race ask or a follow request (FB-085). No number. It stays until answered or until the ask runs out; looking doesn't clear it. Feed updates and high fives never set it. Inside Friends, the tab where the answer is gets the same dot.
- "Moving today?": at most one question per friend per Asia/Jakarta day (gym, walk or anything), with three answers (I'm in, Later today, Next time). It ends with the day. No answer shows nothing to the asker.
- Together day: two friends who share each have a workout that counts on the same Asia/Jakarta day. One celebration per person per day, also a day later, never older. A class or walk only counts here if its owner shares those; a gym session counts with at least one logged set.
- At most two friend notifications per person per day (starts, questions, answers and high fives together). "Next time" sends none.
- Following (FB-057): a request, and once accepted both are friends. Either one can unfollow, which ends it for both. A rejection is silent: the other person keeps seeing "Requested", and asking again within 30 days doesn't come through. At most 50 open requests per person.
- Feed (FB-083): newest first. A workout that raised a strength level says so, only while its owner shares progress. A day a friend and I both trained gets a card; two friends of mine training together does not.
- Quiet friends: last shared workout 4 to 30 Asia/Jakarta days ago, at most 3, after the first card. Needs "Friends can see my sessions" and "Friends can see when I'm quiet" (on by default). If a newer class or walk is private, nothing shows. Friends see the number of days; the person never does.
- A poke counts as that day's question. The same friend isn't offered again for 3 days.
- Opening a friend's workout (FB-083): the exercises and how many sets, or the sport and its minutes, from the last 14 days. Weights and reps only while its owner shares progress. Never effort, notes, pain, soreness, swaps or a name typed by hand.
- Inviting to train (FB-083): one or more friends, gym, walk or anything, a day within a week and morning, afternoon or evening. Answers: "I'm in" or "Next time". An invite without an answer only says "Invited". Either side can call it off; it ends with its day.
- Race (FB-083): one friend you pick, first to 2 to 30 workouts. The friend says yes, names another goal (then you say yes) or "Not now"; an ask lasts 14 days. It starts the day both agree.
- A race moves at most one step per Asia/Jakarta day, for a workout that counts as under Together day, also a private one: saying yes to the race is the yes to that number. The first day somebody reaches the goal ends it; the same day is a win for both. The result shows for 7 days. It says who got there first, nothing about the other. Only the two racers see it, and it ends for both when one leaves or unfollows. One open race per pair.
- Never shown: who hasn't answered a question, counts per friend, a ranking of friends.

## Shields (FB-090) **(assumption)**
- Every package has a shield of 3 or 4 parts (table in `CONTENT.md`). A finished workout with at least one set paints one part of the shield its day belongs to, in any order. Both Calisthenics levels paint the same shield.
- The last part finishes the shield: it goes on the shelf and the next one starts empty. Finished shields of all packages share one numbering and eight emblems in a fixed order, then again with a gold rim.
- A repeated day paints nothing new. Nothing resets over time, and painted parts stay when the package changes.
- Only an undone or deleted workout takes paint back. Shields add no crown steps.
- Counted from the sessions on the phone, so there is no new table. Friends don't see shields.

## Skill quest (FB-088) (signed off 30 Dec)
A real-life skill to train for. First one: carry my child upstairs. Code: `src/content/skill-quests.ts`, `src/domain/skill/`.
- Picked by the person, never preset. One quest at a time; it can be stopped before it is unlocked.
- It has 12 steps: one per counted workout since it was picked, the same way as the road (a double step for coming back). Nothing moves it back except deleting a workout.
- Three small tests open at steps 4, 8 and 12: a backpack of 5, 8, then 10 kg on the front, one flight up (`CONTENT.md`). The person says "I did it" or "Next time". "Next time" changes nothing; there is no "failed".
- A test waits while pregnant or breastfeeding, and on a day whose session check named back, knee or hand. The test screen also says to skip it when one of those hurts.
- Passing the third test unlocks the skill. It stays unlocked, and shows as an achievement.
- "Used it today" counts a Jakarta day once; a second tap takes it back.
- A test never changes loads, sets, sessions or the plan. Moves that build the skill are only marked.
- Friends never see the quest, the tests or the days used. An unlocked skill shows with the other achievements, only while progress is shared.

## Session order
- The warm-up always comes first.
- After it, every section (core, each weighted exercise, cardio) can be done in any order (FB-010), and the person can switch sections at any time, even halfway through an exercise: sets already logged stay, and the section can be finished later. Scrollable section tabs at the top of the session, with the progress bar below, jump to any of them; "Next" goes to the first section not done yet, in program order. **(assumption: warm-up stays first)**
- The program order is only the suggestion. Nothing is "out of order".

## Core bundles (FB-064) **(assumption, needs Dito's safety sign-off)**
- Every session starts with the back-friendly Big 3. The whole core section can be swapped for another bundle until it is marked done, for that session only (`docs/CONTENT.md` "Core bundles").
- A move the quick check, knee mode or pregnancy rules out drops out of its bundle, and so does one that is already in the session as a weighted exercise or needs a machine this gym doesn't have. A bundle without the move it is named after, or with only one move left, isn't offered.
- When a picked bundle no longer fits, the Big 3 comes back.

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
