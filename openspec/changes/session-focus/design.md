# Design

## Context
Sessions today are A or B (`src/content/programs.ts`), picked by `nextTemplate`, built by `buildToday` in `src/features/session/plan.ts`. Loads are saved per exercise, so any list can reuse them. Approved exercises: 10 program exercises, 12 replacements, Big 3 core, warm-ups, zone 2 cardio. Rule 5 forbids anything else.

## Goals / Non-Goals
**Goals:** pick Recommended or one of five fixed focus sessions on /today; same session machinery; private and offline.
**Non-Goals:** free muscle chips (Dito chose fixed lists), new exercises, custom user-built lists, schedules per focus, desktop layout.

## Decisions

### The five lists (all ids already in the catalog)
Every focus session keeps warm-up first, Big 3 core, and zone 2 cardio, like A and B. Load slots:

| Focus | Load exercises |
|---|---|
| Upper body | Chest press, Lat pulldown, Shoulder press, Cable row, Farmer carry |
| Chest | Chest press, Incline push-up, Cable chest press, Lat pulldown, Cable row |
| Legs & glutes | Leg press, Goblet squat, Glute bridge (hip thrust offer), Leg curl, Suitcase carry |
| Core | Glute bridge, Farmer carry, Suitcase carry (Big 3 section as usual) |
| Functional | Goblet squat, Glute bridge, Cable row, Farmer carry, Suitcase carry |

- Chest keeps two pulling moves so push and pull stay balanced (posture, long sitting). **(assumption: Dito to confirm)**
- Core stays 3 rounds of 10 s holds (McGill), no extra rounds or loaded crunches (CONTENT.md "Not allowed"); it is a shorter day. **(assumption)**
- Start loads for replacements used as main moves come from their own `start_load` and calibrate like a swap (already how `startLoadFor` works).

### Data shape
- Content: `focusSessions: { id, name, why, items: ProgramItem[] }[]` in `src/content/focus-sessions.ts`, validated by the existing Zod schemas; a catalog test checks ids and `back_friendly`.
- Session row: keep `template` ("A"/"B", the recommendation of that day) and add `focus: FocusId | null`. `nextTemplate` ignores rows with a focus. Alternative (encode focus in `template`) rejected: it breaks typed A/B code and old rows.
- Migration `workout_sessions.focus text null`, synced like other columns. Old rows read as null.

### UI
- /today: a daisyUI radio card list ("Pick your session"), Recommended first and selected, showing "Session A" or "B" and a one-line why per focus. The existing brief below shows the chosen list. Start session navigates to `/session?focus=<id>`; an open session ignores the query and uses its stored focus.
- Labels: recap, share text and partner feed say the focus name ("Legs & glutes done") instead of "Session A".
- Knee stop-legs: the knee is answered in the same quick check on /today, after the pick, so a Legs & glutes pick starts as Upper body (`focusForToday`) and the existing knee rest note explains it. Neutral color, no red.
- Partner feed keeps "Session A/B" for now: pulling `focus` from the server before the migration is applied would break the partner pull, and friends (PR 28) replaces that feed.

## Risks / Trade-offs
- Chest with three pressing moves adds chest volume for beginners; mitigated by the same 2-3 sets and RIR rule. Flagged for Dito's sign-off in `docs/LAUNCH.md`.
- Someone could pick Legs every day; the app doesn't judge, and the recommendation stays available.
- Collision: another thread is reshaping /today. Build after it merges and rebase onto it.
- Migration must be applied on Supabase before syncing new rows; until then the column is kept locally only (outbox retries).
