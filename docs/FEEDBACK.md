# Feedback Inbox

> **Mobile only, for now.** Lo Siento is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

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
| FB-014 | 2026-12-16 | tweak | Workout page too packed: compact set rows (Set N, load, reps, check), smaller "how many more" picker, all sections on one page with a sticky section tab bar, completed sections and tabs highlighted | session | P1 | planned | PR #27 (open, not merged) | Built, waiting for Dito's review. Reference: older "Latihan Hari Ini" artifact. Original prompt not in this thread; text kept as recorded by another session. |
| FB-015 | 2026-12-18 | idea | Otot mana yang masih kerasa lemah | progress | P3 | new | | Not built. Open: which muscles Dito means. |
| FB-016 | 2026-12-18 | idea | kg dan set sebelumnya sebagai prefill | session | P2 | new | | Not built (only the glute bridge pick reads last sets). Open: skipped session or machine change; user can edit; offline (rule 2). |
| FB-017 | 2026-12-18 | idea | dr prefilled kg dan set tambahkan guide untuk naik turunkan beban di sesi berikutnya | session | P2 | new | | Not built as a visible guide. Progression rules exist in RULES.md. Open: wording without judgment (rule 3). Depends on FB-016. |
| FB-018 | 2026-12-18 | idea | tambahkan pendinginan (sifatnya opsional bg pengguna) | session | P3 | new | | Not built. Not in CONTENT.md. Open: which moves (rule 5), how long, counts as complete without it? |
| FB-019 | 2026-12-18 | idea | pengen memperbanyak suatu mesin. Contoh pengen banyak menggunakan barbel | session | P3 | new | | Not built. Barbell only in the replacement list; free weights are F39. Open: earlier? back-friendly check. |
| FB-020 | 2026-12-18 | idea | buat achievements. Contoh non pull up progress | progress | P2 | triaged | cp11 gamification (ROADMAP) | Not built. Moved to the first change after launch (18 Dec). Open: what "non pull up progress" means. No streaks or miss-based badges (rule 3); private by default (rule 1). |
| FB-022 | 2026-12-18 | idea | workout program/personalized challenges. Contoh: pul up. Clarified 18 Dec: Challenges -> pull up challenge, ada achievementnya jika selesai | session | P2 | triaged | cp11 gamification (ROADMAP) | Not built. Moved to the first change after launch (18 Dec). Pull-up challenge with an achievement when completed (this also covers the pull-up example in FB-020). Pull-up not in CONTENT.md (rule 5): add it there first, back-friendly check, assisted option. |

## Done / Dropped (archive)

Move finished rows here to keep the Inbox short. Keep the ID. Audit of 18 Dec: each "done" row was checked against the literal prompt.

| ID | Idea | Outcome | Tracked in |
|---|---|---|---|
| FB-002 | add variety to the warm ups, including the availability of the machine, people get bored easily. Clarified 18 Dec: user bisa memilih warm up yang diinginkan. Jangan disaklekkan kepada suatu warm up | reopened: the user must be able to pick any warm-up they want, not locked to one. Today the screen has 8 options with easy bike pre-selected as "Recommended", and the stair climber and rowing are hidden in some cases. To check: remove the lock-in (pre-selected default, hidden options) | cp01b-foundation-refinements, cp02 | cp01b-foundation-refinements, cp02 |
| FB-003 | add workout level: newbie, intermidiate, expert  (wordsmith needed). Wordsmith chosen 18 Dec: Beginner / Functional / Monster | reopened: the code still says "Just starting", "Getting steady", "Going strong". Rename to Beginner / Functional / Monster (src/domain/profile/level.ts, tests, copy) | PR #17 |
| FB-004 | plan to highlight consistencies: remind that consistencies > pushing hard,  on workout level selection, etc (need explore) | done | PR #17 |
| FB-005 | Download my data | done (prompt text from another session) | PR #17 |
| FB-006 | select day to workout (optional), people often do not know their schedule, but they prone to inconsistent with different schedule per week | done | PR #17 |
| FB-007 | notification to workout (very low prior) | done in code; needs VAPID keys, functions, cron (SETUP_BACKEND step 5) | PR #17 |
| FB-008 | friend is working out notif (very low) | done in code; needs the same push setup as FB-007 | PR #17 |
| FB-009 | Next day adjustment for today weight / underweight | reopened: Dito does not understand what was built (18 Dec). Built: a "fuel check" that pauses the calorie deficit when BMI is low or weight drops fast. It never changes training load. Needs a plain explanation, then Dito decides to keep, change or drop it. Safety numbers and copy still need his sign-off in LAUNCH.md | PR #17 |
| FB-010 | Usually workout plan are chunked by sections such as core, leg, chest, etc. Often the user wants to finish the section not in the suggested order (often because the machine is occupied). Make it flexible for the user to jumble accross section | done: section tabs, jump to any section | PR #17 (reshaped by FB-014, PR #27 open) |
| FB-011 | Profile and Settings behind a top-right avatar, three-tab dock | done (prompt text from another session) | PR #14 |
| FB-012 | cartoonize theme like brawl star + animations | done as an opt-in playful look; check against the Brawl Stars reference | PR #17 |
| FB-013 | Hide scrollbars across the app | done (prompt text from another session) | pushed to master |
| FB-021 | Program: add pull-up (example) | dropped: duplicate of FB-022, not a prompt found in the thread | |
