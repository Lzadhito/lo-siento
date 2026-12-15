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
| FB-003 | 2026-12-14 | idea | Add workout level: newbie, intermediate, expert (wordsmith the names) | session | P2 | planned | PR #17 (`fb003-workout-levels`) | Tiers (`tier_1`, `tier_2`) are the start: load columns that can grow. Level picker and names come after launch. Wording options (no ranking feel, rule 3): `Just starting` / `Getting steady` / `Going strong`, or `Easing in` / `Building` / `Pushing`. Open: what changes per level (load, volume, exercises)? Exercises must stay within CONTENT.md (rule 5); check safety in RULES.md. App is built for two beginners, so may be post-launch (PRD_LANJUTAN) |
| FB-004 | 2026-12-14 | idea | Highlight consistency over pushing hard: remind it on level selection and other moments | progress | P2 | planned | PR #17 (`fb004-steady-over-hard`)
| FB-005 | 2026-12-14 | idea | Download my data / backup | pwa/sync | P2 | planned | PR #17 (`fb005-download-my-data`)
| FB-006 | 2026-12-14 | idea | Optional: pick the workout day for the week. People often don't know their schedule and are inconsistent with a different schedule each week | session | P2 | planned | PR #17 (`fb006-week-plan`)
| FB-007 | 2026-12-14 | idea | Notification reminder to work out | session | P3 | planned | PR #17 (`fb007-fb008-push-notifications`)
| FB-008 | 2026-12-14 | idea | Notification when a friend is working out | partner | P3 | planned | PR #17 (`fb007-fb008-push-notifications`)
| FB-009 | 2026-12-15 | idea | Daily adjustment based on today's body weight / underweight | safety | P2 | planned | PR #17 (`fb009-fuel-check`), needs safety sign-off
| FB-010 | 2026-12-15 | idea | Jumble across sections: let the user finish a section (core, legs, chest, etc.) in any order, e.g. when the machine is occupied | session | P2 | planned | PR #17 (`fb010-any-order-sections`)
| FB-012 | 2026-12-15 | idea | Cartoon theme like Brawl Stars, with animations | other | P3 | planned | PR #17 (`fb012-playful-theme`)

## Done / Dropped (archive)

Move finished rows here to keep the Inbox short. Keep the ID.

| ID | Idea | Outcome | Tracked in |
|---|---|---|---|
| FB-002 | Warm-up variety: pick from 8 back-friendly options based on which machine is free | done: choice of 8 warm-ups, easy bike recommended; stair climber hidden in knee mode, rowing hidden until levels exist | cp01b-foundation-refinements, cp02 |
| FB-011 | Profile and Settings behind a top-right avatar, three-tab dock | done | PR #14 |
