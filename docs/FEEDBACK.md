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
| FB-001 | 2026-12-14 | idea | _Example: show last session's weight on the set row_ | session | P1 | new | | Delete this example row |
| FB-002 | 2026-12-14 | idea | Add variety to warm-ups (not only easy bike); pick based on which machine is free so people don't get bored | content | P2 | planned | cp01b-foundation-refinements | Warm-up is now a choice of 8 (easy bike recommended); stair climber hidden in knee mode, rowing hidden until levels exist; filtering built in cp02 (knee mode hides stair climber, rowing hidden for everyone). Was: warm-up is fixed: 5 min easy bike (`CONTENT.md`). Needs: list of back-friendly warm-up options, machine-availability toggle (offline, per session), no new exercises beyond CONTENT.md without Dito's OK (rule 5). Related: F31 keeps warm-up fixed |
| FB-003 | 2026-12-14 | idea | Add workout level: newbie, intermediate, expert (wordsmith the names) | session | P2 | planned | cp01b-foundation-refinements | Tiers (`tier_1`, `tier_2`) are the start: load columns that can grow. Level picker and names come after launch. Wording options (no ranking feel, rule 3): `Just starting` / `Getting steady` / `Going strong`, or `Easing in` / `Building` / `Pushing`. Open: what changes per level (load, volume, exercises)? Exercises must stay within CONTENT.md (rule 5); check safety in RULES.md. App is built for two beginners, so may be post-launch (PRD_LANJUTAN) |
| FB-004 | 2026-12-14 | idea | Highlight consistency over pushing hard: remind it on level selection and other moments | progress | P2 | new | | Needs exploring: where to show it (level picker, session start, finishing a session, empty states), copy tone (casual, short, no judgment, no daily streaks). Pairs with FB-003. Candidate for `/openspec-explore` |
| FB-005 | 2026-12-14 | idea | Download my data / backup | pwa/sync | P2 | triaged | | Supabase Free has no automatic backups (see ARCHITECTURE.md "Hosting and free-tier limits"). Each phone's Dexie copy is only a partial backup. Needs: an export of a user's own tables (training, food, body, checkins) to a file they keep themselves. Not part of M0-M6; after launch |
| FB-006 | 2026-12-14 | idea | Optional: pick the workout day for the week. People often don't know their schedule and are inconsistent with a different schedule each week | session | P2 | new | | Keep it optional, no fixed calendar. Flexible per week, no "missed" wording (rule 3). Could pair with FB-004 (consistency). Explore: where it sits (week view, session start) |
| FB-007 | 2026-12-14 | idea | Notification reminder to work out | session | P3 | new | | Very low priority. Needs notification permission. On iPhone, PWA push only works after "Add to Home Screen". Copy must not guilt (rule 3). Probably post-launch |
| FB-008 | 2026-12-14 | idea | Notification when a friend is working out | partner | P3 | new | | Very low priority. Privacy first (rule 1): only if both sides opt in, enforced in RLS; default hidden. Probably post-launch |
| FB-009 | 2026-12-15 | idea | Daily adjustment based on today's body weight / underweight | safety | P2 | new | | Body-safety topic: ask Dito before deciding anything (CLAUDE.md: don't guess). Explore: what triggers it (weight drop vs. target), what changes (load, volume, or a rest/eat prompt?), and how it's worded. No "underweight" label or red color (rule 3). Likely needs RULES.md formulas first |
| FB-010 | 2026-12-15 | idea | Jumble across sections: let the user finish a section (core, legs, chest, etc.) in any order, e.g. when the machine is occupied | session | P2 | new | | Today the order is fixed: warm-up, McGill Big 3, five load exercises as A-B-A / B-A-B (`CONTENT.md`), then cardio. Also fixed in `RULES.md`: the ±30-min session takes the first 3 weighted exercises. F08 "do another exercise first" is only a one-off swap. Needs: rule for which order is allowed (sections done as a whole? core and warm-up fixed?), and how the ±30-min cut-off works when order changes. Plan first; no code until approved |
| FB-011 | 2026-12-15 | idea | Merge Profile and Settings into one page opened from a clickable avatar at the top right, so the bottom navbar has only three tabs (Home, Food, Progress) | app shell | P2 | planned | branch `claude/project-thread-iu18yp` | Keep all profile and settings features; old `/settings` links still land on the merged page; must fit 360-430 px with no sideways scroll |
| FB-011 | 2026-12-15 | idea | Cartoon theme like Brawl Stars, with animations | other | P3 | new | | Visual style, not a feature change. Explore: a custom daisyUI theme (built on `cupcake`, rule 8), bold outlines, chunky buttons, playful motion. Animations: keep them short, skip when the OS asks for reduced motion, and don't use red or shake for a missed session (rule 3). Check phone performance and the 360-430 px layout. Plan and show a sample screen before any code |

## Done / Dropped (archive)

Move finished rows here to keep the Inbox short. Keep the ID.

| ID | Idea | Outcome | Tracked in |
|---|---|---|---|
