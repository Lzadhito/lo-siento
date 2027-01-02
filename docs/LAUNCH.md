# Launch readiness (cp10)

The human checkpoint before the full feature set (4 Jan). Code can't decide these; a person ticks each box.
Run every automated check with one command: `bun run check:all` (typecheck, unit tests, build, Playwright offline at 390 px, RLS tests).

## 1. Sign off the assumptions
Each line is a number nobody has confirmed. Change it in the file named, or tick it as fine.
All app numbers live in `src/domain/constants.ts` unless another file is named.

### Training
- [ ] Automatic weight (FB-045, RULES.md "Load"): `STEP_SHARE` 5%, `LIGHT_DUMBBELL_STEP_KG` 1 kg under `LIGHT_DUMBBELL_BELOW_KG` 10 kg, `TOP_REPS_BY_STEP` 12/15/20/25 reps, `BODYWEIGHT_TOP_REPS` 15, two sessions when reps left isn't answered, `LANDING_REPS` 8, `MIN_SETS_FOR_UP` 2, `GOAL_SETS` 2, carries: `CARRY_GOAL_S` 5 and `CARRY_TOP_EXTRA_S` 10 seconds before more weight.
- [ ] Safety: no automatic increase while pregnant or breastfeeding, and none for squat and leg curl moves in knee mode (FB-045).
- [ ] `STEP_KG` machine 2.5 kg, dumbbell 2 kg (RULES.md allows machine 2.5-5, dumbbell 1-2).
- [ ] Barbell (FB-019, RULES.md "Barbell"): which moves carry the "Not safe for back pain" chip, off when pregnant or breastfeeding, `STEP_KG` barbell 2.5 kg, `FIRST_BARBELL_KG` 10 kg, the start loads and technique points of the 9 new moves (`src/content/replacements.ts`), the Barbell and Powerlifting lists, and the 6 Smith machine moves (FB-044): start loads, technique points, counting plates only.
- [ ] Grip and core moves (FB-040, CONTENT.md "Grip and core moves"): start loads, 20-second holds, technique points, the dead bug standing in for carries on a sore back or hurt hand day, and the Core and Grip & core lists.
- [ ] Calf moves (FB-062, CONTENT.md "Calf moves"): start loads, technique points, and calves resting on a knee pain day.
- [ ] More muscles (FB-068, CONTENT.md "More muscles"): start loads, technique points, the Arms list, which moves rest on a sore back day, and outer hips, inner thighs and shins resting on a knee pain day.
- [ ] Core bundles (FB-064, CONTENT.md "Core bundles"): which moves are in each, and 3 rounds for all of them, also the hanging knee raise and ab wheel.
- [ ] `FIRST_DUMBBELL_KG` 4 kg: first dumbbell after bodyweight.
- [ ] `DROP_AFTER_BREAK` 10% after more than 14 days off (RULES.md allows 10-20%).
- [ ] `SORENESS_HEAVY_MIN` 4: soreness 4 or 5 on the optional 0-5 scale counts as heavy (FB-037).
- [ ] `LOAD_MAX_KG` 500: the heaviest weight that can be typed, a guard against typos (FB-035).
- [ ] Swapping to another muscle group (FB-036, RULES.md "Swapping exercises"): the hip thrust is never offered there, and no leg group is offered while the knees rest.
- [ ] `KNEE_STOP_SCORE` 4: knee pain this high stops leg training.
- [ ] One-tap quick check (FB-029, RULES.md "Knees" and "Hands"): "Knee hurts" alone always rests the legs today; knee and hand together become a short Core day.
- [ ] Sore back (RULES.md "Back"): which exercises count as `loads_back`, leg press staying in, no weight increase that day, and the note wording.
- [ ] Cooldown (FB-018, CONTENT.md "Cooldown"): check the three stretch cues and hold times against the NHS page.
- [ ] Weak muscles (FB-015, RULES.md "Weak muscles"): one extra set, at most one added exercise, and which days add nothing.
- [ ] Too easy (FB-052, RULES.md "Too easy"): 10 reps on every set for one step more, steps of at most 15%, one more set otherwise.
- [ ] Full body mix (FB-073, CONTENT.md and RULES.md "Full body mix"): the seven moves of A and B and which take turns.
- [ ] Walks (FB-048, RULES.md "Walks"): `WALK_LEVELS` 15 to 30 minutes, `WALK_EASY_MINUTES` 5, `WALK_COUNTS_MINUTES` 15, `WALKS_PER_LEVEL` 3, the stop line on the walk screen, `STRENGTH_OFFER_QUIET_DAYS` 28.
- [ ] Strength levels (FB-075, RULES.md "Strength levels"): `LEVEL_SHARE` 10% per level, `LEVEL_REPS` 10, `ROAD_AHEAD` 4, which moves count, and the same level 1 for everyone.
- [ ] Timed moves (FB-074, RULES.md): `TIMER_READY_S` 5 seconds to get ready and to switch sides, `TIMER_SCREEN_ON_S` 180. Try a carry at the gym with the phone on the floor.
- [ ] Quest path (FB-048, RULES.md "Quest path"): `PATH_STEPS` 12, `PATH_STOPS`, `PATH_REWARD_STEPS`, `COMEBACK_DAYS` 5. Four weeks after it goes live: did workout days go up? If not, change or remove the path.
- [x] Skill quest (FB-088, RULES.md "Skill quest", CONTENT.md "Skill quest tests"): test loads 5, 8, 10 kg at steps 4, 8, 12, the backpack method, and who the test waits for. Signed off 30 Dec, with the request to merge. Four weeks after it goes live: did anyone tap "Used it today"?
- [ ] Shorter week (FB-039, RULES.md "Shorter week"): the upper/legs split, one extra set per main lift, `CATCH_UP_SESSIONS_PER_WORKOUT` 3, and which days add nothing.
- [ ] No fixed days (FB-058, RULES.md "No fixed days"): `FLEXIBLE_SESSIONS_PER_WEEK` 2, one rest day between workouts, `ROUTINE_MIN_WEEKS` 2 in `ROUTINE_LOOKBACK_DAYS` 28 before a weekday is offered as the person's own.
- [ ] Corrected set (FB-042, RULES.md "Up"): when the sets still to log follow a corrected weight. Same for a weight changed per set (FB-046).
- [ ] `RECOMMENDED_TIER` men tier 1, women tier 2 at setup.
- [ ] `LEG_PATTERNS`: the glute bridge (hinge) stays on in knee mode.
- [ ] Start loads per tier for the 12 replacements (`src/content/replacements.ts`).
- [ ] Goblet squat starts at bodyweight, or 4 kg (CONTENT.md).
- [ ] Short session (RULES.md "±30-minute session"): `SHORT_WARMUP_MINUTES` 3, `SHORT_LOAD_EXERCISES` 3, no cardio.
- [ ] A short session counts as completed once 1 weighted exercise is done (RULES.md).
- [ ] Levels (FB-003, RULES.md "Levels"): names, tier per level, Going strong = 3 sets from week one.
- [ ] Rowing warm-up (FB-002, CONTENT.md "Warm-up options"): shown at every level with a form tip, hidden while the back or a hand hurts.
- [ ] Session order (FB-010, RULES.md "Session order"): warm-up first, then every section in any order.
- [ ] Focus sessions (FB-024, CONTENT.md "Focus sessions", `src/content/focus-sessions.ts`): Chest = 3 presses + 2 pulls; Core = Big 3 (same 3 x 10 s) plus bridge and two carries, a shorter day; a Legs & glutes pick becomes Upper body when the knee check says stop legs.
- [ ] Packages (FB-063, CONTENT.md "Packages"): the six lists (owner OK'd the plan and new moves, 31 Dec), start loads and technique points (guesses).
- [x] ACSM (FB-102, shown in the app): Currier et al., Med Sci Sports Exerc 2026;58(4):851-872, DOI 10.1249/MSS.0000000000003897, read 2 Jan 2027. Train all major muscle groups at least 2 days a week; 10+ sets per muscle a week helps size (a target, not a minimum). Its strength advice (80%+ of 1RM) is not followed. Healthy adults; our workouts are not checked by ACSM.
- [ ] A physiotherapist checks Functional, Functional split (also the pain avoider) and the new moves before they go live (advised, not done).
- [ ] Hurt hand (RULES.md "Hands"): which exercises count as `uses_hands` (exercises.ts, replacements.ts), the goblet squat to bench-squat stand-in, Upper body or Chest becoming Legs & glutes, and the session note wording.
- [ ] Class day (FB-026, RULES.md "Class day"): `CLASS_REST_DAYS` 2 days for the suggestion, and the preset body parts per class and sport (`src/content/class-types.ts`).

### Food and body
- [ ] Activity factor 1.375 (`src/features/profile/profileSchema.ts`, `DEFAULT_ACTIVITY_FACTOR`).
- [ ] `DEFICIT_KCAL` 400 kcal under TDEE.
- [ ] `KCAL_FLOOR` men 1500, women 1200 kcal.
- [ ] `PROTEIN_G_PER_KG` 1.4 g per kg.
- [ ] `RECALC_WEIGHT_CHANGE_KG` 2 kg change in the weekly average moves the weight in use.
- [ ] **Safety sign-off needed (FB-009 fuel check, RULES.md "Fuel check"):** `FUEL_LOW_BMI` 18.5, `FUEL_FAST_DROP_SHARE` 1% a week for `FUEL_FAST_DROP_WEEKS` 2 weeks in a row turns the deficit off; and the copy in `src/features/food/copy.ts` (`fuelNote`, `fuelDoctor`).
- [ ] `LOW_ENERGY_INTAKE_SHARE` 0.8: a 3-day average under 80% of the allowance, with 2 weaker sessions in a row, shows the low-energy card.

### AI estimate
- [ ] Pass threshold: median difference of 25% or less on the 20-food test (CONTENT.md).
- [ ] Daily AI call limit per person: 10 (function secret `AI_DAILY_LIMIT`).
- [ ] Daily AI call limit for the whole app: 200 (function secret `AI_GLOBAL_DAILY_LIMIT`). An assumed number: about 20 people using all of theirs.

### Still open from cp02
- [ ] Back-pain handling and the safety copy (`src/features/safety/copy.ts`).

## 2. Check nutrition sources
- [ ] All 33 foods in `src/content/foods.ts` are estimates (`source: null, verified: false`; the app labels them "estimate"). For each one checked against TKPI or a package label, set `source` and `verified: true`. Unchecked items stay estimates (CLAUDE.md rule 7).
- [ ] Fill the 20 known values in `supabase/tests/ai-foods.json`, then run `bun run test:ai` against the deployed function.

## 3. Review content
- [ ] Replacement table (cp04 design) and the photo matches (CONTENT.md "Media").
- [ ] Every exercise has a picture; 8 are our own drawings. Look them over for correct form (CONTENT.md "Media").

## 4. Deploy and install
- [ ] Supabase project set up as in `docs/SETUP_BACKEND.md` (migrations, Edge Functions, `MODEL_API_KEY` as a function secret only).
- [ ] Cloudflare Worker from the repo (`docs/SETUP_BACKEND.md` step 3), with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set.
- [ ] `bun run check:all` passes on the commit that is deployed.
- [ ] Installed to the home screen on both phones; each opened once online, then once in airplane mode.
- [ ] Each person signs in; sharing stays off until they turn it on.
- [ ] Open sign-up: apply `supabase/migrations/20270105000000_open_signup.sql`, deploy `delete-account`, and publish the Google consent screen (needs the `/privacy` page). Then check that a Google account that isn't a test user can sign in, that a second phone gets the history back, and that "Delete my account" works on a throwaway account.
- [ ] Friends (F42): apply `supabase/migrations/20270104000000_friends.sql` and redeploy `notify-partner`. Check on two accounts: invite, accept, share on, feed shows the session, cheer, poke, unfriend.
- [ ] Progress on Profile (FB-053), migration applied 26 Dec: apply `supabase/migrations/20270109000000_friend_progress.sql` **before** deploying the app version that has it. The profile is sent with the new switches once someone turns one on, and sync stops there if the columns are missing. Check on two accounts: off shows nothing, on shows lifting, body weight only with its own switch.
- [x] Class day (FB-026), applied 25 Dec: apply `supabase/migrations/20270106000000_class_logs.sql` **before** deploying the app version that has it. Sync asks for this table, so without it a new phone can't get its history back.
- [x] Avatars (FB-051), applied 26 Dec: apply `supabase/migrations/20270108000000_avatars.sql` **before** deploying the app version that has it. Without the column, sync stops for anyone who picks an avatar.
- [x] High fives (FB-049), migration applied 26 Dec (the two-account check is still to do): apply `supabase/migrations/20270110000000_high_fives.sql` **before** deploying the app version that has it. Without the new column, sync stops for anyone who turns on sharing or answers the question about classes. Check on two accounts: log a class, high five, high five back, both see the clap. Sign off the numbers in RULES.md "Friends".
- [x] "Moving today?" (FB-049), migration applied 26 Dec (the two-account check is still to do): apply `supabase/migrations/20270111000000_moving_today.sql` **before** deploying the app version that has it. Without the new columns, sync stops for anyone who asks a question. Check on two accounts: ask, answer, see the answer, then both log a workout and see the Together day. Sign off the numbers in RULES.md "Friends".
- [ ] Feed and poke (FB-083): apply `supabase/migrations/20270117000000_feed_and_poke.sql` **before** deploying the app version that has it. Without it, sync stops for anyone who raises a level or sends a poke. Then check on two accounts: a level up, a quiet friend, a poke and its answer.
- [ ] Invites and opening a workout (FB-083): apply `supabase/migrations/20270118000000_train_invites.sql` and `20270119000000_friend_workout.sql` **before** deploying the app version that has them. Without them, fetching friends' data stops. Then check on two accounts: invite, answer, cancel, and open a workout with progress shared and not shared. Redeploy `notify-partner` for the notifications.
- [ ] Race, levels, crown and achievements on a friend's profile (FB-083): apply `supabase/migrations/20270120000000_races.sql`, `20270121000000_friend_levels.sql` and `20270122000000_friend_trophies.sql` **before** deploying the app version that has them. Then check on two accounts: ask, another goal, yes, a workout moves it one step, leave.
- [ ] Skill quest (FB-088): apply `supabase/migrations/20270123000000_skill_quests.sql` **before** deploying the app version that has it (merging deploys). Without it, sync stops for everyone, not only for people with a quest. Then pick a quest on one account and check it shows on a second phone.
- [x] After a workout (FB-052), applied 27 Dec: apply `supabase/migrations/20270112000000_after_workout.sql` **before** deploying the app version that has it. Without the columns, sync stops for anyone who answers one of the two questions.
- [x] Follow by name (FB-057), migration applied 27 Dec (the two-account check is still to do): apply `supabase/migrations/20270113000000_follow.sql` **before** deploying the app version that has it. Without it, search and Follow say they need a connection; sync goes on. Check on two accounts: find by name, follow, reject, follow again, accept, unfollow.
- [ ] Side quests (FB-077): apply `supabase/migrations/20270116000000_side_quests.sql` **before** deploying the app version that has it. Without the column, sync stops for every new profile and for anyone who changes their picks.
- [ ] Postponed (after launch), notifications (FB-007, FB-008): VAPID keys, `CRON_SECRET`, both functions deployed, hourly schedule (`docs/SETUP_BACKEND.md` step 5). Test a partner push and a reminder on both phones; on iPhone only from the Home Screen app. Check the push copy in `supabase/functions/_shared/push.ts`.
- [ ] Timer alerts (FB-070), on a real phone: log a set, then let the rest end with the app open, with the screen locked, with another app open, and with music playing. Neither the chime nor the off-screen beep may stop the music or video; it can dip and must come back by itself.

## 5. Gym dry run
- [ ] The wife completes a full session alone, without help, on her own phone.
- [ ] Note anything that confused them in `docs/FEEDBACK.md`, fix what breaks.

Done when: both phones have it installed, the RLS tests pass, and the wife completed the dry run session alone.
