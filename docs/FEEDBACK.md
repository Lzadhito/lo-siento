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

| ID | Date | Type | Idea | Area | Prio | Status | Tracked in | Notes |
|---|---|---|---|---|---|---|---|---|
| FB-014 | 2026-12-16 | tweak | Workout page too packed: compact set rows (Set N, load, reps, check), smaller "how many more" picker, all sections on one page with a sticky section tab bar, completed sections and tabs highlighted | session | P1 | triaged | | Reference: older "Latihan Hari Ini" artifact |

## Done / Dropped (archive)

Move finished rows here to keep the Inbox short. Keep the ID.

| ID | Idea | Outcome | Tracked in |
|---|---|---|---|
| FB-002 | Warm-up variety: pick from 8 back-friendly options based on which machine is free | done: choice of 8 warm-ups, easy bike recommended; stair climber hidden in knee mode, rowing hidden until levels exist | cp01b-foundation-refinements, cp02 |
| FB-011 | Profile and Settings behind a top-right avatar, three-tab dock | done | PR #14 |
| FB-003 | Workout levels: Just starting, Getting steady, Going strong | done | PR #17 |
| FB-004 | Consistency over pushing hard reminders | done | PR #17 |
| FB-005 | Download my data | done | PR #17 |
| FB-006 | Optional week plan | done | PR #17 |
| FB-007 | Workout reminder notification | done; needs VAPID keys, functions, cron (SETUP_BACKEND step 5) | PR #17 |
| FB-008 | Partner working out notification (opt-in both sides) | done; needs the same push setup as FB-007 | PR #17 |
| FB-009 | Fuel check: pause the calorie cut on low or fast-dropping weight | done; safety numbers and copy still to sign off in LAUNCH.md | PR #17 |
| FB-010 | Sections in any order (scrollable section tabs) | done | PR #17 |
| FB-012 | Opt-in playful look | done | PR #17 |
| FB-013 | Hide scrollbars across the app | done | pushed to master |
| FB-015 | 2026-12-18 | question | Which muscles still feel weak? Track weak muscle groups and use it when choosing exercises | progress | P3 | new | | Captured as-is from Dito's note (Indonesian). Open: is this a per-person self-report (for example a "still weak" tag per muscle group), and should it change exercise choice or only show progress? Ask Dito which muscles he means before designing anything. Exercises stay within CONTENT.md (rule 5) |
| FB-016 | 2026-12-18 | idea | Prefill kg and sets from the last session | session | P2 | new | | Captured from Dito's note. Each set row starts with the kg and set count from the last time this exercise was done, so there's less typing at the gym. Open: which value when the last session was skipped or the machine changed, and whether the user can edit it (offline, rule 2). Related to FB-001 (show last weight) |
| FB-017 | 2026-12-18 | idea | Guide for going up or down in kg next session, shown next to the prefilled kg and sets (FB-016) | session | P2 | new | | Captured from Dito's note. Show a short hint per exercise: stay, go up, or go down, with the reason. Rules already exist in `RULES.md` (all sets hit 12 reps with 2+ in reserve: go up one step; skipped more than 2 weeks: go down 10-20%). Needs: exact wording with no judgment (rule 3), and the hint must work offline (rule 2). Pure logic goes in `src/domain/` with tests |
| FB-018 | 2026-12-18 | idea | Optional cool-down at the end of the session | session | P3 | new | | Captured from Dito's note. Cool-down is not in `CONTENT.md` yet (session order ends with zone 2 cardio). Make it optional, the user can skip it. Open: which moves (rule 5: only from `CONTENT.md`, or add them there first), how long, and whether finishing without it still counts as complete |
| FB-019 | 2026-12-18 | idea | Use more barbell work (more machine replacement with barbell) | session | P3 | new | | Captured from Dito's note. Today's program is machine-first (`CONTENT.md`); barbells only appear in the replacement list (back squat, RDL, good morning). Free weights are planned for later (PRD: "Later"; F39 "Level up to free weights"). Open: should barbell options come in earlier, and which ones? Back-friendly check needed (rule 5); the level picker (FB-003) may be the gate |
| FB-020 | 2026-12-18 | idea | Achievements (badges) for progress, e.g. non pull-up progress | progress | P3 | new | | Captured from Dito's note; the example is "non pull-up progress" (unclear: ask what he means). Badges should celebrate effort and steady work, not streaks or misses (rule 3, no daily streaks). Open: which milestones, whether they're private or shared with the partner (rule 1, default hidden), and whether they're shown offline. Exercises stay within `CONTENT.md` (rule 5) |
| FB-021 | 2026-12-18 | idea | Program: add pull-up (example) | content | P3 | new | | Captured from Dito's note; only the example "pull up" was given, so the meaning is unclear. Pull-up is not in `CONTENT.md` yet (closest is lat pulldown). Rule 5 means any new exercise must go into `CONTENT.md` first, with a back-friendly check. Open: is this a new exercise in the program, a goal/progress target, or a replacement option? Ask Dito before adding |
| FB-022 | 2026-12-18 | idea | Workout program / personalized challenges, e.g. pull-up | session | P3 | new | | Captured from Dito's note. Optional extra goals on top of the fixed program, picked by the user (e.g. pull-up). Pull-ups are not in `CONTENT.md` (rule 5), so the exercise must be added there first, with a back-friendly check and an assisted/band option. Open: is it a goal (target reps) shown in the session, and should it link to the achievements in FB-020? Post-launch likely |
