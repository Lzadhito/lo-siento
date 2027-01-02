# Content

> **Mobile only, for now.** Side Quest is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

## Session order (±60-70 minutes)
1. 5-minute warm-up, easy pace: pick one from "Warm-up options" (easy bike recommended).
2. McGill Big 3, 3 x hold 10 seconds each: curl-up, side plank on knees, bird dog.
3. Seven load exercises (A or B, see "Full body mix"), 10-12 reps, leave 2-3 in reserve. Suggested order is the table order; any order works (`RULES.md` "Session order").
4. Zone 2 cardio, 10-15 minutes (bike or incline walk).

Dito: A-B-A, then B-A-B. Wife: A, then B.

Starting loads are per **tier**, not per person: Tier 1 is the heavier column, Tier 2 the lighter one.

## Levels
A person picks a level in their profile (FB-003); the level picks the tier. A and B are the same at every level.
- **Just starting**: Tier 2, 2 sets in the first week.
- **Getting steady**: Tier 1, 2 sets in the first week.
- **Going strong**: Tier 1, 3 sets from the first week.
Details in `RULES.md` "Levels".

## Cooldown (FB-018)
Optional, about 5 minutes, after cardio. The cardio (easy bike or incline walk, 10 to 15 minutes) counts as the easy walk, so the cooldown has no walk of its own (27 Dec, Dito). It never counts toward "done". On a day with a sore back, knee or hand it is the easy walk only. It is for winding down: the app makes no claim about soreness or recovery.

| Move | How | Hold |
|---|---|---|
| Calf stretch | Back heel down | 15 sec each side |
| Back of thigh stretch | Leg up, other knee bent | 15 sec each side |
| Glute stretch | Pull thigh in | 15 sec each side |

The app shows a photo carousel with one short line per move (FB-060). The back of thigh photo has the other leg straight, so its line says to bend that knee, which is gentler on the back.

The stretches follow the NHS "how to stretch after exercising" routine. **The cues have not been checked against the NHS page itself** (it couldn't be opened), so read them there before relying on them.

## Warm-up options
5 minutes, easy pace (you can still talk). A free pick (FB-002): swipe or tap a tab, and every option shows at every level. On a day when something hurts, the ones that strain that part are hidden (`RULES.md`).

| Option | Notes |
|---|---|
| Easy bike | **Recommended** |
| Incline walk (treadmill) | |
| Recumbent bike | Back supported; gentlest on a sore back day |
| Elliptical | No impact |
| Flat walk (treadmill) | |
| Arm bike | |
| Stair climber | Hard on the knees: hidden while knee mode is on (`RULES.md`) |
| Rowing machine | Needs technique (rounded lower back risk), so it shows a form tip; hidden while the back hurts |

## Session A
| Exercise | Pattern | Tier 1 start | Tier 2 start | Sets |
|---|---|---|---|---|
| Leg press | squat | 40 kg | 20 kg | 3 |
| Machine chest press | horizontal push | 20 kg | 10 kg | 3 |
| Chest-supported dumbbell row | horizontal pull | 8 kg | 4 kg | 3 |
| Seated leg curl | knee flexion | 15 kg | 10 kg | 3 |
| Machine shoulder press | vertical push | 10 kg | 5 kg | 3 |
| Standing calf raise | calf raise | bodyweight | bodyweight | 2 |
| Seated dumbbell curl | elbow flexion | 6 kg | 3 kg | 2 |

## Session B
| Exercise | Pattern | Tier 1 start | Tier 2 start | Sets |
|---|---|---|---|---|
| Goblet squat to bench | squat | 8 kg | bodyweight (**recommended**) or 4 kg **(assumption)** | 3 |
| Lat pulldown | vertical pull | 30 kg | 15 kg | 3 |
| Dumbbell floor press | horizontal push | 8 kg | 4 kg | 3 |
| Glute bridge (**recommended**) or hip thrust | hinge | bodyweight | bodyweight | 3 |
| Incline reverse fly | rear fly | 4 kg | 2 kg | 3 |
| Standing calf raise | calf raise | bodyweight | bodyweight | 2 |
| Triceps pushdown | elbow extension | 10 kg | 5 kg | 2 |

## Technique points
- **Leg press:** lower back and glutes stay pressed against the pad; feet shoulder-width; lower to about 90 degrees; don't lock the knees.
- **Chest press:** handles level with mid-chest; shoulders down and back; return slowly over 2-3 seconds.
- **Lat pulldown:** thighs locked under the pad; pull to upper chest; don't pull behind the head.
- **Glute bridge:** ribs down; push through the heels; don't arch the lower back.
- **Hip thrust:** upper back on the bench edge; ribs down, chin tucked; push through the heels; don't arch the lower back at the top.
- **Farmer carry:** stand tall, short steps; pick up and put down by squatting.
- **Goblet squat:** dumbbell at the chest; sit back until you touch the bench; knees track over toes.
- **Shoulder press:** back against the pad; don't lock the elbows.
- **Cable row:** sit upright; squeeze shoulder blades together; body doesn't swing.
- **Leg curl:** knees aligned with the machine's pivot; lower slowly in both directions.
- **Suitcase carry:** don't lean sideways; switch sides.

## Core (McGill Big 3)
- **Curl-up:** lie on your back, one knee bent, hands under the lower back. Lift head and shoulders slightly, neck doesn't flex.
- **Beginner side plank:** support on elbow and knee, body in a straight line. Each side.
- **Bird dog:** on all fours, extend opposite arm and leg, back flat. Each side.

### Core bundles (FB-064) **(assumption)**
The Swap button on Core changes the whole section for this session. In `src/content/core-bundles.ts`. Every bundle is 3 rounds; the Big 3 hold 10 seconds, the other moves use their own target ("Grip and core moves" below).

| Bundle | Moves | Not back-safe (chip) |
|---|---|---|
| Back-friendly (default) | Curl-up, side plank, bird dog | |
| Hang + leg raise | Dead hang, hanging knee raise, dead bug | yes |
| Planks | Plank, side plank, dead bug | |
| Ab wheel | Ab wheel, side plank, bird dog | yes |

## Why this exercise
| Exercise | Line shown in the app |
|---|---|
| Leg press | Strong legs for squatting and climbing stairs, back supported |
| Chest press | Pushing strength, with a guided movement path |
| Lat pulldown | Stronger upper back, balance for long sitting |
| Glute bridge | Strong glutes help take load off the lower back |
| Hip thrust | Next step after the bridge: more glute work, back still supported |
| Farmer carry | Carrying practice, like holding a child and groceries |
| Goblet squat | Learn a safe squat |
| Shoulder press | Strength for lifting overhead |
| Cable row | Shoulders and upper back, posture balance for sitting |
| Leg curl | Hamstrings to support the knees |
| Suitcase carry | Core resisting sideways lean, like carrying on one side |

## Muscle focus titles (FB-014)
Each exercise card is titled by the muscles its movement pattern mostly works, from `src/content/focus.ts`:
squat: Legs · hinge: Glutes & hamstrings · knee flexion: Hamstrings · calf raise: Calves · hip abduction: Outer hips · hip adduction: Inner thighs · toe raise: Shins · horizontal push: Chest · vertical push: Shoulders · side raise: Side shoulders · rear fly: Rear shoulders · shrug: Upper traps · elbow flexion: Biceps · elbow extension: Triceps · vertical pull: Back · horizontal pull: Upper back · carry: Grip & core (carries, holds and the moves in "Grip and core moves").

## Full body mix (FB-073) **(assumption)**
The recommended session keeps the muscles of A or B and changes the moves. The move that waited longest is next (`RULES.md` "Full body mix"). Only back-friendly moves already in this file. Source: `src/content/variants.ts`.

| Session | Moves that take turns |
|---|---|
| A | Leg press, Split squat |
| A | Machine chest press, Standing cable chest press |
| A | Chest-supported dumbbell row, Seated row machine, Seated cable row |
| A | Seated leg curl, Stability ball leg curl, Lying leg curl |
| A | Machine shoulder press, Seated dumbbell shoulder press, Half-kneeling landmine press |
| A | Seated dumbbell curl, Hammer curl, Cable curl |
| Both | Standing calf raise, Dumbbell calf raise |
| B | Goblet squat to bench, Dumbbell step-up, Landmine squat to bench |
| B | Lat pulldown, Single-arm cable pulldown, half kneeling |
| B | Dumbbell floor press, Incline push-up on a bench |
| B | Glute bridge, Glute drive machine |
| B | Incline reverse fly, Face pull |
| B | Triceps pushdown, Lying dumbbell triceps extension, Seated overhead triceps extension |

## Focus sessions (FB-024)
Picked on Today under "Packages", in "Just today", instead of the recommended session (which stays the default). It is for that session only; the package stays (FB-072). Only exercises already in this file. Each keeps the warm-up, the McGill Big 3 and zone 2 cardio. A focus session doesn't move the A/B rotation. Source: `src/content/focus-sessions.ts`.

| Focus | Load exercises |
|---|---|
| Upper body | Chest press, lat pulldown, shoulder press, cable row, seated dumbbell curl, triceps pushdown (FB-068), farmer carry |
| Arms (FB-068) **(assumption)** | Seated dumbbell curl, triceps pushdown, hammer curl, lying dumbbell triceps extension, farmer carry: biceps and triceps take turns |
| Chest **(assumption)** | Chest press, incline push-up, standing cable chest press, lat pulldown, cable row (two pulls keep the balance) |
| Legs & glutes | Leg press, goblet squat, glute bridge (hip thrust offer), leg curl, standing calf raise (FB-062), suitcase carry |
| Core **(assumption)** | Glute bridge, dead bug, Pallof press, plank, suitcase carry (Big 3 as usual, no extra rounds) |
| Grip & core (FB-040) **(assumption)** | Farmer carry, dead bug, dead hang, Pallof press, wrist curl: grip and core take turns |
| Everyday moves (id `functional`) | Goblet squat, glute bridge, cable row, farmer carry, suitcase carry |
| Barbell (FB-019) | Landmine squat, bench press, bar row, glute bridge (hip thrust offer), landmine press |
| Powerlifting (FB-019) | Back squat, bench press, deadlift, barbell shoulder press, bar row. |

## Packages (FB-063) **(assumption)**
A ready-made plan of several sessions, picked once with "Packages" on Today. The recommended session then comes from it, in turn (`RULES.md` "Next session"). Without a pick it is A and B, shown as "Full body". Each session keeps the warm-up, the core section and zone 2 cardio. Source: `src/content/packages.ts`. Plain names picked by the owner (31 Dec); the ids are older and never change.

10-12 reps, carries and holds in seconds. 3 sets unless marked; 2 sets of everything in the first week and after more than 2 weeks off.

Full body and Functional each have a **Quick** and a **Split** way on one card (FB-102). Based on the ACSM 2026 guidelines (`LAUNCH.md` "ACSM"): Quick trains every main muscle on at least 2 days a week, Split on 2 days with at least 10 sets for each big muscle (calves and arms at least 6).

**Functional** (`functional`, Quick, 2-3 days a week). Also the pain avoider.

- Lift and carry: Goblet squat to bench, Incline push-up on a bench, Chest-supported dumbbell row, Dumbbell pick-up from a box, Front-hug carry, Seated lateral raise (2 sets), Dumbbell shrug (2 sets), Single-leg calf raise (2 sets)
- Climb and reach: Dumbbell step-up, Dumbbell floor press, Lat pulldown, Stability ball leg curl, Suitcase carry, Half-kneeling landmine press (2 sets), Reverse wrist curl (2 sets), Single-leg calf raise (2 sets)
- One side at a time: Leg press, Standing cable chest press, One-arm dumbbell row, Glute bridge, Floor get-up, Seated leg curl (2 sets), Incline reverse fly (2 sets), Single-leg calf raise (2 sets)

**Functional split** (`functional_split`, Split, 4 days a week). Days Push, Climb, Pull, Carry in rounds (`RULES.md` "Muscle rounds"). Same care as Functional.

- Push: Dumbbell floor press, One-arm dumbbell row, Half-kneeling landmine press, Standing cable chest press, Single-arm cable pulldown (2 sets), Triceps pushdown (2 sets)
- Climb: Dumbbell step-up, Leg press, Seated leg curl, Floor get-up (2 sets), Glute bridge (2 sets), Single-leg calf raise
- Pull: Lat pulldown, Incline push-up on a bench, Seated cable row, Incline reverse fly (2 sets), Incline dumbbell press (2 sets), Seated dumbbell curl (2 sets)
- Carry: Dumbbell pick-up from a box, Goblet squat to bench, Front-hug carry, Glute bridge, Stability ball leg curl, Suitcase carry (2 sets), Single-leg calf raise

**Gentle strength** (`gentle`) is merged into Functional and not offered. Whoever picked it follows Functional; its saved workouts keep their names.

**Full body split** (`upper_lower`, 4 days a week)

Full body split: the four days are the muscles Chest, Legs, Back and Arms (`RULES.md` "Muscle rounds"). Thighs and glutes share one day and arms have their own (owner, 31 Dec). Push & Pull: Push, Pull, Push, Pull; pick either on Today. A saved workout from the old Glutes day counts as Legs.

- Chest (upper, chest focus): Machine chest press, Lat pulldown, Smith machine incline press, Seated row machine, Chest fly machine
- Legs (thighs, glutes and calves): Leg press, Glute bridge, Seated leg curl, Reverse lunge, Leg extension machine (2 sets), Lying leg curl (2 sets), Standing calf raise (2 sets), Seated calf raise (2 sets)
- Back (upper, back focus): Seated cable row, Dumbbell floor press, Assisted pull-up machine, Machine shoulder press, Incline reverse fly
- Arms (arms, and a second round for the legs): Seated dumbbell curl, Triceps pushdown, Leg press, Lying leg curl, Glute drive machine, Hammer curl (2 sets), Seated overhead triceps extension (2 sets), Standing calf raise (2 sets)

**Push & Pull** (`push_pull`, 4 days a week)

- Push day: Leg press, Machine chest press, Machine shoulder press, Chest fly machine, Seated lateral raise (2 sets), Triceps pushdown (2 sets), Standing calf raise (2 sets)
- Pull day: Lat pulldown, Glute bridge, Seated cable row, Seated leg curl, Incline reverse fly (2 sets), Seated dumbbell curl (2 sets)
- Push day: Goblet squat to bench, Dumbbell floor press, Seated dumbbell shoulder press, Split squat, Seated lateral raise (2 sets), Seated overhead triceps extension (2 sets), Seated calf raise (2 sets)
- Pull day: Chest-supported dumbbell row, Glute drive machine, Assisted pull-up machine, Lying leg curl, Face pull (2 sets), Hammer curl (2 sets)

**Aesthetics: Shoulders & Chest** (`shoulders_back`, 3 days a week)

- Width: Lat pulldown, Machine shoulder press, Leg press, Machine chest press, Seated lateral raise, Seated dumbbell curl (2 sets), Seated leg curl (2 sets), Standing calf raise (2 sets)
- Thickness: Seated cable row, Goblet squat to bench, Incline dumbbell press, Glute bridge, Cable lateral raise, Incline reverse fly (2 sets), Cable external rotation (2 sets), Triceps pushdown (2 sets)
- Width and thickness: Single-arm cable pulldown, half kneeling, Seated dumbbell shoulder press, Split squat, Straight-arm cable pulldown, Dumbbell floor press, Lying leg curl (2 sets), Standing calf raise (2 sets), Hammer curl (2 sets)

**Aesthetics: Legs & Glutes** (`glutes_legs`, 3 days a week)

- Glutes: Glute bridge, Machine chest press, Lat pulldown, Goblet squat to bench, Hip abduction machine, Standing calf raise (2 sets), Pallof press (2 sets)
- Thighs: Leg press, Seated cable row, Machine shoulder press, Seated leg curl, Cable pull-through (2 sets), Face pull (2 sets), Dead bug (2 sets)
- Glutes and torso: Reverse lunge, Incline push-up on a bench, Single-arm cable pulldown, half kneeling, Glute bridge, Lying leg curl, Band side walk (2 sets), Seated calf raise (2 sets)

Both Functional ways also have: 12-15 reps with about 3 left and no automatic weight increases for the first 4 weeks (counted once for both), the half-kneeling hip stretch and the lying open-book stretch in the cool-down, and a line on when to stop and see a doctor. It never says that it prevents or treats pain. **A physiotherapist should check it and the new moves before launch.**

**Calisthenics** (`calisthenics`, 2-3 days a week, FB-093). Your own body does the lifting; it needs a bench, a bar, a stability ball and, for newcomers, light dumbbells. One card with two levels: Newcomer (default) and Experienced (`calisthenics_pro`).

Newcomer:
- Push and row: Bodyweight squat to bench, Incline push-up on a bench, Bar row, Glute bridge, Seated lateral raise (2 sets), Stability ball leg curl (2 sets), Single-leg calf raise (2 sets), Dead hang (2 sets)
- Pull-up path: Split squat, Assisted pull-up machine, Incline push-up on a bench, Bar row (2 sets), Glute bridge, Seated lateral raise (2 sets), Stability ball leg curl (2 sets), Single-leg calf raise (2 sets)
- All of it: Reverse lunge, Push-up, Assisted pull-up machine, Bar row (2 sets), Glute bridge, Seated lateral raise (2 sets), Stability ball leg curl (2 sets), Single-leg calf raise (2 sets)

Experienced:
- Push and row: Bodyweight squat to bench, Push-up, Bar row, Glute bridge, Bench dip (2 sets), Stability ball leg curl (2 sets), Single-leg calf raise (2 sets)
- Pull-ups: Split squat, Negative pull-up (2 sets), Pike push-up, Bar row, Glute bridge, Push-up, Stability ball leg curl (2 sets), Single-leg calf raise (2 sets)
- All of it: Reverse lunge, Push-up, Assisted pull-up machine, Pike push-up, Bar row, Glute bridge, Stability ball leg curl (2 sets), Single-leg calf raise (2 sets)

The newcomer's light lateral raises are there because no easy bodyweight move gives the side shoulders their weekly sets.

Four moves are new with it, also in Swap. All are bodyweight with no kg field; targets and technique points are coaching guesses **(assumption)**. They get harder with more reps.

| Move | What it adds | Target | Flags |
|---|---|---|---|
| Push-up | Pushing from the floor | 5-10 reps | uses_hands, loads_back |
| Pike push-up | Shoulders without weights | 5-8 reps | uses_hands, loads_back |
| Bench dip | Triceps, feet on the floor | 6-10 reps | uses_hands |
| Negative pull-up | The way to a first pull-up | 3-5 reps | uses_hands, loads_back |

### New moves (also in Swap)
| Move | What it adds | Tier 1 start | Tier 2 start | Flags |
|---|---|---|---|---|
| Dumbbell pick-up from a box | Lifting something from a low height | 8 kg | 4 kg | uses_hands, loads_back |
| Front-hug carry | Carrying a child or a heavy bag against your chest | 10 kg | 6 kg | uses_hands, loads_back |
| Side lunge | Strength moving sideways, not only forward | bodyweight | bodyweight | uses_hands, loads_back, knee_heavy |
| Floor get-up | Getting down to the floor and back up | bodyweight | bodyweight | uses_hands, loads_back, knee_heavy |
| Leg extension machine | Front thighs on their own | 15 kg | 10 kg | knee_heavy |
| Reverse lunge | One leg at a time, for glutes and thighs | bodyweight | bodyweight | uses_hands, loads_back, knee_heavy |
| Assisted pull-up machine | A path to your first pull-up | bodyweight | bodyweight | uses_hands |
| Chest fly machine | Chest work without tiring the triceps | 15 kg | 5 kg | uses_hands |
| Incline dumbbell press | Upper chest | 8 kg | 4 kg | uses_hands |
| Cable lateral raise | Steady tension on the side shoulders | 3 kg | 2 kg | uses_hands, loads_back |
| Straight-arm cable pulldown | Back work when the biceps are tired | 10 kg | 5 kg | uses_hands, loads_back |
| Cable external rotation | The small muscles that steady your shoulder | 3 kg | 2 kg | uses_hands, loads_back |
| Cable pull-through | A standing hip move for the glutes | 10 kg | 5 kg | uses_hands, loads_back |
| Band side walk | Outer hips without a machine | bodyweight | bodyweight | - |
| Half-kneeling hip stretch (cool-down) | Front of the hips | - | - | - |
| Lying open-book stretch (cool-down) | Upper back rotation | - | - | - |

Start loads and technique points are coaching guesses, not checked with a trainer. The assisted pull-up's stack helps rather than loads, so the app logs reps only and never changes its weight. Machines added: leg extension, chest fly, assisted pull-up.

### Weekly sets per muscle
1 set for a move's main muscle, half for a helper. At the fewest recommended days, whichever session the week starts on: chest, back, shoulders, front thighs and glutes at least 6; hamstrings and calves at least 4; biceps and triceps at least 3. Checked by `src/content/weeklySets.test.ts`.

## My plan (FB-104)
A person's own plan: 1 to 6 days of 1 to 10 moves each, picked from every strength move in this file (core, warm-up and cardio come by themselves). Days are recommended in turn like a package. Sets, reps and loads follow the usual rules. Moves that aren't back-safe are pickable with the chip, and left out for a person who is pregnant or breastfeeding. Source: `src/content/custom.ts`; day ids `custom_1` to `custom_6` never change.

## Shield parts (FB-090) **(assumption)**
Source: `src/content/shields.ts`.

| Package | Parts |
|---|---|
| Full body | any 4 workouts |
| Full body split | Chest, Legs, Back, Arms |
| Functional | Lift, Climb, One side |
| Functional split | Push, Climb, Pull, Carry |
| Calisthenics | Push, Pull, All |
| Push & Pull | Push, Pull, Push, Pull |
| Shoulders & back | Width, Thick, Both |
| Glutes & legs | Glutes, Thighs, Torso |
| My plan | any 4 workouts |

## Not in the app
Loaded sit-ups/crunches, Russian twists, barbell good mornings, loaded back extensions.

## Barbell moves (FB-019)
In `src/content/replacements.ts`, so each one also shows up in Swap. Start loads count the bar and are **assumptions**.

| Move | Muscles | Tier 1 start | Tier 2 start | Not back-safe (chip) |
|---|---|---|---|---|
| Barbell bench press | Chest | 20 kg | 10 kg | |
| Bar row (hanging under a racked bar) | Upper back | bodyweight | bodyweight | |
| Landmine squat to bench | Legs | 20 kg | 10 kg | |
| Half-kneeling landmine press | Shoulders | 20 kg | 10 kg | |
| Hip thrust, can carry a bar | Glutes & hamstrings | bodyweight | bodyweight | |
| Barbell back squat | Legs | 20 kg | 10 kg | yes |
| Barbell deadlift | Glutes & hamstrings | 40 kg | 20 kg | yes |
| Romanian deadlift | Glutes & hamstrings | 20 kg | 10 kg | yes |
| Barbell shoulder press | Shoulders | 15 kg | 10 kg | yes |
| Bent-over barbell row | Upper back | 20 kg | 10 kg | yes |

### Smith machine (FB-044)
The bar runs on rails. Bars weigh very different amounts from brand to brand, so the load is **the plates on both sides, without the bar**. All six show up in Swap. Start loads are **assumptions**.

| Move | Muscles | Tier 1 start | Tier 2 start | Not back-safe (chip) |
|---|---|---|---|---|
| Seated shoulder press | Shoulders | 10 kg | 5 kg | |
| Bench press | Chest | 10 kg | 5 kg | |
| Incline press | Chest | 10 kg | 5 kg | |
| Squat | Legs | 20 kg | 10 kg | yes |
| Romanian deadlift | Glutes & hamstrings | 20 kg | 10 kg | yes |
| Bent-over row | Upper back | 10 kg | 5 kg | yes |

The technique points are common coaching cues, not checked with a trainer. The bench press always starts with the safety pins or a spotter.

## Grip and core moves (FB-040)
In `src/content/replacements.ts`, muscle group "Grip & core", so each one also shows up in Swap on the carries. Start loads and targets are **assumptions**.

| Move | Works | Target | Tier 1 start | Tier 2 start | Not back-safe (chip) |
|---|---|---|---|---|---|
| Dead bug | Core | 10-12 reps | bodyweight | bodyweight | |
| Plank | Core | 20 s | bodyweight | bodyweight | |
| Pallof press | Core | 10-12 reps per side | 5 kg | 2.5 kg | |
| Ab wheel, from the knees | Core | 6-10 reps | bodyweight | bodyweight | yes |
| Hanging knee raise | Grip and core | 6-10 reps | bodyweight | bodyweight | yes |
| Dead hang | Grip | 20 s | bodyweight | bodyweight | |
| Plate pinch | Grip | 20 s per hand | 5 kg | 2.5 kg | |
| Wrist curl | Grip | 10-12 reps | 4 kg | 2 kg | |
| Reverse wrist curl | Grip | 10-12 reps | 2 kg | 1 kg | |

Bodyweight moves get harder with more seconds or reps. The technique points are common coaching cues, not checked with a trainer. The 20-second holds are the low end of what [fitness sites](https://www.bodyspec.com/blog/post/grip_strength_exercises_beginner_to_advanced_guide) give beginners; no guideline was found. The hanging straight-leg raise puts about 3000 N on the spine ([2015 study](https://researchers.mq.edu.au/en/publications/muscle-activity-and-spine-load-during-anterior-chain-whole-body-l/), read in a search summary), so its bent-knee version gets the chip too. The ab wheel is a cautious pick.

## Calf moves (FB-062)
Muscle group "Calves". The standing calf raise is in the Legs & glutes session, and all five show up in Swap. 10-12 reps. Start loads are **assumptions**.

| Move | Tier 1 start | Tier 2 start |
|---|---|---|
| Standing calf raise | bodyweight | bodyweight |
| Single-leg calf raise | bodyweight | bodyweight |
| Dumbbell calf raise | 8 kg | 4 kg |
| Leg press calf raise | 40 kg | 20 kg |
| Seated calf raise (machine) | 20 kg | 10 kg |

The technique points are common coaching cues, not checked with a trainer. The standing calf machine is left out: its pads press down on the shoulders and spine.

## More muscles (FB-068)
Eight muscle groups that had no exercise of their own. Biceps and triceps are in Upper body and the Arms session. All of them show up in Swap. 10-12 reps. Start loads are **assumptions** (dumbbells: each, except the overhead extension with one dumbbell in both hands).

| Muscles | Move | Tier 1 start | Tier 2 start |
|---|---|---|---|
| Biceps | Seated dumbbell curl | 6 kg | 3 kg |
| Biceps | Preacher curl machine | 10 kg | 5 kg |
| Biceps | Hammer curl | 6 kg | 3 kg |
| Biceps | Cable curl | 10 kg | 5 kg |
| Biceps | Barbell curl | 10 kg | 10 kg |
| Triceps | Triceps pushdown | 10 kg | 5 kg |
| Triceps | Lying dumbbell triceps extension | 4 kg | 2 kg |
| Triceps | Triceps extension machine | 10 kg | 5 kg |
| Triceps | Seated overhead triceps extension | 8 kg | 4 kg |
| Triceps | Close-grip bench press | 20 kg | 10 kg |
| Side shoulders | Seated lateral raise | 4 kg | 2 kg |
| Side shoulders | Standing lateral raise | 4 kg | 2 kg |
| Rear shoulders | Incline reverse fly | 4 kg | 2 kg |
| Rear shoulders | Reverse fly machine | 10 kg | 5 kg |
| Rear shoulders | Face pull | 10 kg | 5 kg |
| Upper traps | Dumbbell shrug | 10 kg | 6 kg |
| Upper traps | Barbell shrug | 20 kg | 10 kg |
| Outer hips | Hip abduction machine | 20 kg | 10 kg |
| Outer hips | Standing side leg raise | bodyweight | bodyweight |
| Inner thighs | Hip adduction machine | 20 kg | 10 kg |
| Inner thighs | Band inner thigh pull | bodyweight | bodyweight |
| Shins | Wall toe raise | bodyweight | bodyweight |
| Shins | Seated toe raise | bodyweight | bodyweight |

The technique points are common coaching cues, not checked with a trainer. Left out on purpose: neck moves, and back extensions (see "Not allowed in the first 4 weeks").

## Replacements (Claude Code task, needs Dito's review)
Create 2-3 replacements per exercise. Each replacement must have:
`pattern, muscles, machine_id | null, back_friendly, knee_friendly, cues[]`. Photos for every exercise and replacement are mapped in `src/content/media.ts` (see Media below).
`back_friendly: false` only for the moves marked "Not back-safe" in "Barbell moves", "Smith machine" and "Grip and core moves". Include at least one that needs no machine.
**Proposed in cp04** (`src/content/replacements.ts`, table in `openspec/changes/cp04-gym-adaptation/design.md`): 12 new back-friendly exercises plus swaps between program exercises. Waiting for Dito's review; start loads are assumptions.

## Machines
`id, name_id, aliases[], body_group, image, exercise_ids[]`.
Start with the machines in the programs and their replacements.

## Foods
Schema: `id, name, place (warteg|minimarket|kaki_lima|padang|ojol|rumah), portion, grams, kcal, protein_g, price_idr, lighter_version, source, verified`.
- Main source: TKPI (Indonesian Food Composition Table) or product labels.
- No source: `verified: false`, shown as an estimate.
- Prices are estimates; editable in the app.
- Start: ~30 items that are bought most often.

Proposed starter list: white rice (full/half), tempe orek (sweet-savory tempeh), fried tempeh, tofu, Dutch-style omelette (telur dadar), balado eggs (chili eggs), fried chicken, boiled/grilled chicken, fried fish, clear vegetable soup (sayur bening), stir-fried water spinach (tumis kangkung), sour vegetable soup (sayur asem), gado-gado (vegetable salad with peanut sauce), ketoprak (rice cake, tofu, and peanut sauce), pecel (vegetables with peanut sauce), chicken soto, chicken porridge (bubur ayam), rendang (beef in coconut curry), ayam pop (steamed-then-fried chicken), fried snacks (gorengan), crackers (kerupuk), fried rice (nasi goreng), fried noodles (mie goreng), bread, banana, UHT milk, yogurt, sweet iced tea (es teh manis), milky coffee (kopi susu).

## Starter warteg packs (values filled from the food list)
1. Half rice + tempeh + clear vegetable soup + egg
2. Half rice + tofu + stir-fried water spinach + chicken
3. Half rice + tempeh + sour vegetable soup + fish

Tips: half rice, little broth, choose clear vegetable soup, fried batter snacks in moderation.

## Cheap home menus (one dish for the whole family, different portions)
1. Vegetable omelette + tempeh
2. Chicken and vegetable soup + tofu
3. Grilled/fried fish + sour vegetable soup + tempeh

Plate guide: half vegetables, a quarter protein, a quarter rice.

## AI test
20 foods with known values, run through a script.
Report the difference per item. Pass threshold: median difference <= 25% **(assumption)**.

## Media (cp09)
Activity icons on Today (FB-056) come from [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache 2.0); the padel racket is our own drawing.

Body part icons on the done screen (FB-052) come from [Game Icons](https://game-icons.net) (CC BY 3.0, so the credit in Settings has to stay).

Start and end photos come from [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense, public domain), stored in `public/media/exercises/` as 640 px WebP and precached for offline use (about 2 MB in total).
`src/content/media.ts` maps every exercise and replacement to a photo folder, or `null` when there is no picture of the same movement. ExerciseDB GIFs are personal use only, so they are not used in this public repo.
Where no free photo shows the move, the app shows our own start and end drawings (SVG, credited "Drawing: Side Quest"): suitcase carry, curl-up, bird dog, arm bike, band pulldown, glute drive machine, landmine squat to bench, half-kneeling landmine press, the five calf raises, the two toe raises, the split squat, the pike push-up and the bench dip (feet on the floor). They are made by `scripts/exercise-drawings.mjs`; edit a pose there and run it again. To swap a drawing for a real photo, add the WebP folder, point `src/content/media.ts` at it, and delete the drawing.
Every exercise now has a picture, and a unit test fails if a new one doesn't.
Close matches worth a look: easy walk (the treadmill photo), back of thigh stretch (the other leg is straight, not bent), glute bridge (shown as a bodyweight bridge), machine row (lever iso row), bodyweight squat to bench (plain bodyweight squat), side plank (side bridge from the knees), dead hang (the start photo of a pull-up).

## Skill quest tests (FB-088) (signed off 30 Dec)
A test, not a training exercise: it is never added to a session. The load is one-litre water bottles (1 kg each) in a backpack worn on the front, so both hands stay free and the weight sits close. Go slowly, one hand on the rail.

| Test | Load | At step |
|---|---|---|
| 1 | 5 kg | 4 |
| 2 | 8 kg | 8 |
| 3 | 10 kg | 12 |

10 kg is about a one-year-old: the [WHO median](https://cdn.who.int/media/docs/default-source/child-growth/child-growth-standards/indicators/weight-for-age/sft-wfa-girls-p-0-5.pdf) is 8.9 kg for girls at 12 months and 11.5 kg at 24 months. An older child weighs more, so a later level would be needed. The step numbers and loads are coaching picks, not from a study.

Moves that build it: leg press, goblet squat, bodyweight squat to bench, dumbbell step-up, split squat, farmer carry, suitcase carry.
