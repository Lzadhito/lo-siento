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
| FB-002 | add variety to the warm ups, including the availability of the machine, people get bored easily | done: choice of 8 warm-ups, easy bike recommended; stair climber hidden in knee mode, rowing hidden until levels exist | cp01b-foundation-refinements, cp02 |
| FB-011 | Profile and Settings behind a top-right avatar, three-tab dock | done | PR #14 |
| FB-003 | add workout level: newbie, intermidiate, expert  (wordsmith needed) | done | PR #17 |
| FB-004 | plan to highlight consistencies: remind that consistencies > pushing hard,  on workout level selection, etc (need explore) | done | PR #17 |
| FB-005 | Download my data | done | PR #17 |
| FB-006 | select day to workout (optional), people often do not know their schedule, but they prone to inconsistent with different schedule per week | done | PR #17 |
| FB-007 | notification to workout (very low prior) | done; needs VAPID keys, functions, cron (SETUP_BACKEND step 5) | PR #17 |
| FB-008 | friend is working out notif (very low) | done; needs the same push setup as FB-007 | PR #17 |
| FB-009 | Next day adjustment for today weight / underweight | done; safety numbers and copy still to sign off in LAUNCH.md | PR #17 |
| FB-010 | Usually workout plan are chunked by sections such as core, leg, chest, etc. Often the user wants to finish the section not in the suggested order (often because the machine is occupied). Make it flexible for the user to jumble accross section | done | PR #17 |
| FB-012 | cartoonize theme like brawl star + animations | done | PR #17 |
| FB-013 | Hide scrollbars across the app | done | pushed to master |
| FB-015 | 2026-12-18 | question | Otot mana yang masih kerasa lemah | progress | P3 | new | | Open: which muscles Dito means. Not designed yet. |
| FB-016 | 2026-12-18 | idea | kg dan set sebelumnya sebagai prefill | session | P2 | new | | Open: which value to prefill if last session was skipped or machine changed; can the user edit it; must work offline (rule 2). |
| FB-017 | 2026-12-18 | idea | dr prefilled kg dan set tambahkan guide untuk naik turunkan beban di sesi berikutnya | session | P2 | new | | Rules exist in RULES.md (progression, 2+ reps in reserve, >2 weeks skipped). Open: wording without judgment (rule 3); offline. |
| FB-018 | 2026-12-18 | idea | tambahkan pendinginan (sifatnya opsional bg pengguna) | session | P3 | new | | Not in CONTENT.md yet. Open: which moves (rule 5), how long, and whether a session without it still counts as complete. |
| FB-019 | 2026-12-18 | idea | pengen memperbanyak suatu mesin. Contoh pengen banyak menggunakan barbel | session | P3 | new | | Barbell appears only in the replacement list (back squat, RDL, good morning; CONTENT.md). Free weights planned later (PRD F39). Open: earlier? back-friendly check. |
| FB-020 | 2026-12-18 | idea | buat achievements. Contoh non pull up progress | progress | P3 | new | | Open: what 'non pull up progress' means. Badges must not be streak- or miss-based (rule 3); private by default (rule 1). |
| FB-021 | 2026-12-18 | idea | Program: add pull-up (example) | content | P3 | new | | Captured from Dito's note; only the example "pull up" was given, so the meaning is unclear. Pull-up is not in `CONTENT.md` yet (closest is lat pulldown). Rule 5 means any new exercise must go into `CONTENT.md` first, with a back-friendly check. Open: is this a new exercise in the program, a goal/progress target, or a replacement option? Ask Dito before adding |
| FB-022 | 2026-12-18 | idea | workout program/personalized challenges. Contoh: pul up | session | P3 | new | | Pull-up is not in CONTENT.md. Open: add it there first (rule 5, back-friendly check, assisted option). Overlaps FB-021 from another session; merge? |
