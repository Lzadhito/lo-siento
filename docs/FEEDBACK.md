# Feedback Inbox

> **Mobile only, for now.** Side Quest is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

Rapid capture for ideas, bugs, and tweaks. Dump first, sort later. One line is enough.

**Flow:** `new` → `triaged` → `planned` → `done` (or `dropped`)

| Status | Meaning |
|---|---|
| `new` | Just captured, not looked at yet |
| `triaged` | Reviewed, mapped to a feature/milestone, still waiting |
| `planned` | Has an OpenSpec change (put its name in **Tracked in**) |
| `done` | Shipped; put the PR or commit in **Tracked in** |
| `dropped` | Decided no (say why in Notes) |

## How to add an item
1. Copy the next ID (`FB-###`) and append a row to **Inbox** below. Newest at the bottom.
2. Fill **Date**, **Type**, **Idea**. Leave the rest empty, triage fills them.
3. Commit and push to `master` after every new item.
4. Ask Claude: "triage the feedback inbox". It will set Area, Priority, and propose which items to turn into an OpenSpec change (`/openspec-propose`).

**Type:** `idea` · `bug` · `tweak` · `content` · `question`
**Area:** `session` · `food` · `progress` · `partner` · `safety` · `pwa/sync` · `content` · `other`
**Priority:** `P1` before launch (20 Dec) · `P2` after launch · `P3` someday

Check every item against the rules in `CLAUDE.md` (privacy, offline-first, no judgment, back-friendly) before moving it to `planned`.
Anything that needs new exercises or nutrition numbers also goes through `docs/CONTENT.md`.

## Inbox

Idea column = Dito's prompt, word for word (typos included). Claude's analysis goes in Notes only.

| ID | Date | Type | Idea | Area | Prio | Status | Tracked in | Notes |
|---|---|---|---|---|---|---|---|---|
| FB-015 | 2026-12-18 | idea | Otot mana yang masih kerasa lemah | progress | P3 | in progress | session-guide-cooldown (PR 60) | Not built. Open: which muscles Dito means. |
| FB-016 | 2026-12-18 | idea | kg dan set sebelumnya sebagai prefill | session | P2 | in progress | session-guide-cooldown (PR 60) | Not built (only the glute bridge pick reads last sets). Open: skipped session or machine change; user can edit; offline (rule 2). |
| FB-017 | 2026-12-18 | idea | dr prefilled kg dan set tambahkan guide untuk naik turunkan beban di sesi berikutnya | session | P2 | in progress | session-guide-cooldown (PR 60) | Not built as a visible guide. Progression rules exist in RULES.md. Open: wording without judgment (rule 3). Depends on FB-016. |
| FB-018 | 2026-12-18 | idea | tambahkan pendinginan (sifatnya opsional bg pengguna) | session | P3 | in progress | session-guide-cooldown (PR 60) | Not built. Not in CONTENT.md. Open: which moves (rule 5), how long, counts as complete without it? |
| FB-019 | 2026-12-18 | idea | pengen memperbanyak suatu mesin. Contoh pengen banyak menggunakan barbel | session | P2 | done | PR 68 (barbell-lifts) | Asked again 26 Dec: "Enrich the workouts with barbell based workouts". Barbell and Powerlifting sessions plus the same moves in Swap. Every lift is pickable; the ones that are not back-safe carry a chip (Dito, 26 Dec). |
| FB-020 | 2026-12-18 | idea | buat achievements. Contoh non pull up progress | progress | P2 | done | PR 32 (cp11a-achievements) | Achievements screen and reward moment. The pull-up part lives in FB-022. No streaks or miss-based badges (rule 3). |
| FB-022 | 2026-12-18 | idea | workout program/personalized challenges. Contoh: pul up. Clarified 18 Dec: Challenges -> pull up challenge, ada achievementnya jika selesai | session | P2 | triaged | cp11 gamification (ROADMAP) | Not built. Moved to the first change after launch (18 Dec). Pull-up challenge with an achievement when completed (this also covers the pull-up example in FB-020). Pull-up not in CONTENT.md (rule 5): add it there first, back-friendly check, assisted option. |
| FB-023 | 2026-12-18 | idea | Merge home and progress into the same page, with calendar as the main widget if the homepage and below it the start today session button. And today session brief should be in another page | progress | P1 | done | PR 31 (fb023-home-progress-merge) | Calendar shows done and planned days only, nothing marked for missed days (rule 3). |
| FB-024 | 2026-12-19 | idea | * Create multiple session for user to choose the session option before starting it * Let user choose specific muscle to choose if they want, and use current recommendation if they choose none (e.g. by default I want to use your recommendation, but sometime I want to focus on my chest, my body, sometimes my leg, sometimes functional muscles, sometimes core, etc) | session | P2 | done | PR 37 (session-focus) | Dito chose ready-made focus sessions (Upper, Chest, Legs & glutes, Core, Functional) over muscle chips. Existing exercises only (rule 5). |
| FB-025 | 2026-12-20 | idea | Add hurt hand (left, right, both, wordsmith needed). Use case: I have swollen right hand now | session | P1 | done | PR 49 (hand-rest) | Quick check chip "Hand or wrist hurts". Drops gripping moves on both sides (assumption, RULES.md "Hands"). The "Which hand?" step was removed later (FB-029). |
| FB-026 | 2026-12-20 | idea | Option to log joining a class (e.g. Muay Thai) as the day's workout; can't record a class set by set. What can the app offer on class days? | session | P2 | done | PR 62 | Counts for the week, type + duration + effort, body parts worked; next session suggests resting them. |
| FB-027 | 2026-12-20 | tweak | Make the theme only arcade and arcade dark which is called light/dark theme. Use switcher instead of selector, and default to light, not system | other | P1 | done | this PR | Cartoon and Calm looks removed; old saved choices read as Light. Settings shows one "Dark mode" switch. |
| FB-028 | 2026-12-21 | idea | Choosing food from search should be able to adjust the grams before it recorded | food | P2 | done | PR 53 | Tap a search result to open an amount step (grams, prefilled with the usual portion), then log. |
| FB-029 | 2026-12-22 | tweak | In today session, quick check selection should affect the workout choice. No additional checks (which hand, how bad, etc). Order: quick check, workout, how do everyday things feel | session | P1 | done | PR 54 | Each tap changes the workout card live: exercises, sets, and which session tabs fit. Knee tap always rests the legs (assumption). |
| FB-030 | 2026-12-22 | tweak | When back hurts, choose what to change (as a gym trainer, you know better) | session | P1 | done | quick-check-first | Carries, overhead press and unsupported loading sit out; supported stand-ins; weights held (RULES.md "Back"). |
| FB-031 | 2026-12-22 | bug | Broken swap modal in mobile | session | P1 | done | PR 63 (p1-workout-screen) | The sheet was stuck inside the exercise card (the card's pop animation leaves a transform). It now sits at the bottom of the screen. |
| FB-032 | 2026-12-22 | tweak | Too small swap icon | session | P1 | done | PR 63 (p1-workout-screen) | Full-size "Swap" button with the icon and the word. |
| FB-033 | 2026-12-22 | tweak | Dont force to choose reps left before it can be checked | session | P1 | done | PR 63 (p1-workout-screen) | Reps left is optional. Not answered is saved as such and never raises the next weight (RULES.md "Up"). |
| FB-034 | 2026-12-22 | idea | Remove set | session | P1 | done | PR 63 (p1-workout-screen) | A "−" button next to the "+" under the sets, for today only. Logged sets stay, and at least one set stays. |
| FB-035 | 2026-12-22 | idea | Arbitrary kg | session | P1 | done | PR 63 (p1-workout-screen) | Tap the kg to type any weight, comma or dot. Applies to the sets still to log. |
| FB-036 | 2026-12-22 | idea | Swap to different section of muscle, but defaulted to to the same | session | P1 | done | PR 63 (p1-workout-screen) | "Muscle group" picker in the swap sheet, set to the same group. Existing exercises only (rule 5), same safety filters. |
| FB-037 | 2026-12-22 | tweak | Remove how sore are you, or make it optional and make it a horizontal 0 - 5 | session | P1 | done | PR 63 (p1-workout-screen) | Optional, one row from 0 to 5. |
| FB-038 | 2026-12-24 | tweak | Quick check as horizontal wrapped icons so it is more concise, with a "?" beside the title that opens a modal explaining the legends | session | P2 | done | PR 65 (quick-check-icons) | Nine icon buttons, still one tap each (FB-029). The picked answers are named under the title. The "?" is a plain text button, with no border; knee icon for "Knee hurts" and lower back pain icon for "Back hurts" (Dito, 24 Dec). |
| FB-039 | 2026-12-25 | idea | Change the recommendation when the person not working out for the planned frequency of the week. E.g. I plan to workout 4/week. Last workout is tuesday, and now is already saturday, means that it can only achieve 3 workout this week. Adjust it to reach the goal | session | P1 | done | shorter-week | Too few days left: Upper body and Legs & glutes on alternating days, one extra set per main lift (RULES.md "Shorter week"). |
| FB-040 | 2026-12-26 | content | Enrich grip core workouts | session | P2 | in progress | grip-core | Read as the "Grip & core" muscle group, which only had two carries. Nine new moves, a Grip & core session and a fuller Core session. |
| FB-041 | 2026-12-26 | tweak | Rest should be in a floting full width in the bottom of the screen | session | P1 | in progress | rest-bar-edit-set | One bar for the whole session: time left, the next set, Skip rest. It stays in view while scrolling. |
| FB-042 | 2026-12-26 | idea | be able to edit checked previous set (use case: wrong kg/reps) | session | P1 | in progress | rest-bar-edit-set | Tap a checked set to fix its kg or reps, until the session is finished. The next sets follow a corrected weight (RULES.md "Up"). |
| FB-043 | 2026-12-26 | tweak | Done workouts should be in green lining color | session | P1 | in progress | rest-bar-edit-set | A finished section on the workout screen gets a green outline. It was meant to have one, but the theme's navy outline covered it. |
| FB-044 | 2026-12-26 | content | Add barbell machine workouts. Im doing shoulder press with barbell machine | session | P1 | done | PR 72 (barbell-lifts) | Read as the Smith machine (bar on rails). Six moves in Swap: seated shoulder press, bench press, incline press, squat, Romanian deadlift, bent-over row. The weight is the plates only. |
| FB-045 | 2026-12-26 | idea | Automatically help the weight increment progress (plan like you are 20 years of gym trainer) | session | P1 | done | PR 73 (auto-load-increase) | Reps first, then weight, in steps that fit the load. A goal per exercise, set-to-set changes, carries too. Includes PR 70. |
| FB-046 | 2026-12-26 | tweak | The kg changer should be in each reps | session | P1 | in progress | rest-bar-edit-set | The − kg + moved from the top of the exercise into every set. A change also goes to the sets after it, unless one was changed itself. |
| FB-047 | 2026-12-26 | tweak | Please make the set editor in horizontal to save space in mobile | session | P1 | in progress | rest-bar-edit-set | Set, kg, reps and ✓ on one line under column headings, also when a checked set is corrected. Fits a 360 px phone. Then "too packed, lets size it down and use circle button for -+" (26 Dec): small round buttons, no boxes around the numbers. Then "Make the button smaller add more gao between reps and weight col" (26 Dec): 22 px buttons, 28 px between kg and reps. |
| FB-048 | 2026-12-26 | idea | Make exercise very rewarding for people new to it: reward the smallest effort, including a treadmill walk, the same way for every user | progress | P1 | done | PR 74 (small-wins, archived) | Walks of 15 to 30 minutes count as a workout, picked from a picture carousel; every workout is a step on a 12-step quest path with own rewards. Check 4 weeks after go-live whether workout days went up, else change or remove the path. |
| FB-049 | 2026-12-26 | idea | Lets plan this app so user can be felt together to maintain their excercise consistency, and make it fun so it's easier to interact with friend. No need a chat or some kind of free text to talk with people, a reaction, emoji, or something very simple you can think that is enough to gather group to be consistent | partner | P2 | in progress | train-together | Step 1 live (PR 76), step 2 built, step 3 waits for the 4-week check: Friends in a bar at the bottom ("Bottom nav, just the friends while keep home and food in top tab", 26 Dec) with high fives that get answered, "Moving today?" with one-tap answers, and a shared crew path. Builds on friend accounts (F42); fits FB-048. |
| FB-050 | 2026-12-26 | idea | Add weight progress, thus making every excercise record the weight, and have the weight chart for the user to review it | progress | P1 | in progress | weight-progress | PR 75. Meant as body weight (Dito, 26 Dec): an optional field on Today with every workout, and a chart (on Profile since FB-053). The lifting chart built first stays: a card, a page with every exercise, and kg on the glute bridge and bar row. Built on PR 73. |
| FB-051 | 2026-12-26 | idea | Add avatar chooser thr kmage from us | profile | P2 | done | avatar-picker | Read as "the image from us": 14 animals we drew, no photo upload. Shown at the top right, on Profile and to friends. Needs the avatars migration first (LAUNCH.md). |
| FB-052 | 2026-12-26 | idea | Setelah workout selesai tanya optional feedback: - apa workout tadi yang kerasa under workout - punya preferensi pilihan tubuh yg mau di workout sesi selanjutnya? | session | P2 | done | PR 85 (after-workout-questions) | Two optional questions on the "Nice work" screen. Too easy: a step more weight or one more set next time. Next body part: Today opens on it. |
| FB-053 | 2026-12-26 | idea | Lets move all progress to profile, so frineds can see it and we can share it to instagram as pic | progress | P1 | in progress | weight-progress | PR 75. Profile opens on Progress; Home keeps the calendar, the plan and this week. Friends open your profile from the Friends page: off by default, body weight its own switch. A picture for the phone's share menu. Migration 20270109000000 is on the live database (26 Dec). |
| FB-054 | 2026-12-26 | idea | I want crown, and lets plan uiux theme (not including text) that this app is the progress of the user to be the next king/queen. App icon: illustrated, not initials | app | P2 | done | PR 78, PR 80 (road-to-the-crown) | App icon done in PR 78 (gold crown). Built: a crown on the avatar that grows with workouts, the quest path as a road to a castle, crowns and shields on Achievements, a gold main button. Builds on small-wins (PR 74). |
| FB-055 | 2026-12-26 | tweak | Make the avatar wihout eyes or  faceless | profile | P2 | done | avatar-picker | All 14 animals redrawn with no eyes, blush or mouth. Beaks and the koala's nose stay, so the animal is still clear. Same ids, so picked avatars change by themselves. |
| FB-056 | 2026-12-27 | tweak | I dont want walk 15 min button! Instead start today session should have a selectionon the top where it is defaulted to workout, and user can choose walk, padel, tennis, badminton, etc | session | P1 | done | PR 86 (activity-picker, archived) | One start button on Home. Today opens on Workout; a walk gets its timer there, a sport or class a short form. New sports: padel, tennis, badminton, running, swimming, football, basketball. No database change. |
| FB-058 | 2026-12-27 | tweak | The omboarding feel to verbose, i think we can make it one page and use two column grid for short answered question | profile | P1 | in progress | one-page-onboarding | One page instead of 11 screens. Name, birth year, height, weight, sex, back/knee, reminder and treat sit two to a row; days and level are one row each. Round 2 (27 Dec): "change name to nickname; make training days to optional [...] as a 10 years of training coach you can help them adjust to that; back problems and knee problems using icon". Without days: 2 a week, Home names the next good day and later offers the days they tend to use. No database change. |

## Done / Dropped (archive)

Move finished rows here to keep the Inbox short. Keep the ID. Audit of 18 Dec: each "done" row was checked against the literal prompt.

| ID | Idea | Outcome | Tracked in |
|---|---|---|---|
| FB-002 | add variety to the warm ups, including the availability of the machine, people get bored easily. Clarified 18 Dec: user bisa memilih warm up yang diinginkan. Jangan disaklekkan kepada suatu warm up | built, waiting for Dito to merge: warm-ups (and core) are tabs with a carousel, and all eight warm-ups show at every level (rowing with a form tip). Warm-ups that strain a part that hurts today stay hidden | cp01b-foundation-refinements, cp02, free-warmup-pick |
| FB-003 | add workout level: newbie, intermidiate, expert  (wordsmith needed). Wordsmith chosen 18 Dec: Beginner / Functional / Monster | reopened: the code still says "Just starting", "Getting steady", "Going strong". Rename to Beginner / Functional / Monster (src/domain/profile/level.ts, tests, copy) | PR #17 |
| FB-004 | plan to highlight consistencies: remind that consistencies > pushing hard,  on workout level selection, etc (need explore) | done | PR #17 |
| FB-005 | Download my data | done (prompt text from another session) | PR #17 |
| FB-006 | select day to workout (optional), people often do not know their schedule, but they prone to inconsistent with different schedule per week | done | PR #17 |
| FB-007 | notification to workout (very low prior) | done in code; postponed: not set up for launch (needs VAPID keys, functions, cron, SETUP_BACKEND step 5) | PR #17 |
| FB-008 | friend is working out notif (very low) | done in code; postponed with FB-007 (same push setup) | PR #17 |
| FB-009 | Next day adjustment for today weight / underweight | reopened: Dito does not understand what was built (18 Dec). Built: a "fuel check" that pauses the calorie deficit when BMI is low or weight drops fast. It never changes training load. Needs a plain explanation, then Dito decides to keep, change or drop it. Safety numbers and copy still need his sign-off in LAUNCH.md | PR #17 |
| FB-010 | Usually workout plan are chunked by sections such as core, leg, chest, etc. Often the user wants to finish the section not in the suggested order (often because the machine is occupied). Make it flexible for the user to jumble accross section | done: section tabs, jump to any section | PR #17 (reshaped by FB-014, PR #27) |
| FB-011 | Profile and Settings behind a top-right avatar, three-tab dock | done (prompt text from another session) | PR #14 |
| FB-012 | cartoonize theme like brawl star + animations | done: bold cartoon look is now the default (FB-012b), calm stays in Settings | PR #17, fb012b PR |
| FB-013 | Hide scrollbars across the app | done (prompt text from another session) | pushed to master |
| FB-014 | Workout page too packed: compact set rows (Set N, load, reps, check), smaller "how many more" picker, all sections on one page with a sticky section tab bar, completed sections and tabs highlighted | done: one-page session with sticky section tabs and compact set rows (merged 18 Dec) | PR #27 |
| FB-021 | Program: add pull-up (example) | dropped: duplicate of FB-022, not a prompt found in the thread | |
