# Proposal

## Why
Dito: "Lets create workout package, for example I want functional muscle workout package" (27 Dec, FB-063). Today a person can pick one Functional *day* (FB-024), but the recommendation always goes back to A or B. A package is read here as a ready-made plan of several sessions that is picked once and then followed.

## What Changes
- A person can pick a **package**. The recommended session on Today then comes from that package, in turn: 1, 2, 3, 1, and so on. Without a pick, nothing changes (A and B, shown as "Full body").
- First package: **Functional strength**, three full-body sessions (lists in `design.md`), all back-friendly.
- Three new exercises, all back-friendly, also offered in Swap: **dumbbell step-up, split squat, one-arm dumbbell row**. The catalog has no single-leg move and no one-arm row, and a functional plan needs both.
- Picker: one button on the Today card opens photo cards, one tap to choose, one tap to go back to Full body.
- Loads, quick check, swaps, short version, weekly goal and achievements work as they do for every session.
- The choice is saved on the profile, so a new phone keeps it.

## Capabilities

### New Capabilities
- `workout-packages`: picking and following a ready-made plan of several sessions.

### Modified Capabilities
- `session-plan`: the recommended session comes from the picked package, A and B when there is none.

## Impact
- Content: `src/content/packages.ts` (new), three entries in `replacements.ts`, media, `docs/CONTENT.md`.
- Domain: `nextInPackage` in `src/domain/session/`, with tests. `docs/RULES.md` "Next session".
- UI: `TodayScreen.tsx`, session labels, recap.
- Data: one nullable column, `profiles.workout_package`. Owner only, friends don't see it. It must be on the live database **before** the merge.
- Overlap: calves (PR 92), arms and swappable core are being built now and touch the same content files. Build on top of whatever has merged.

## Not in this change
Packages people build themselves, end dates or "week 3 of 6", and more packages. Arms and calves can feed the next ones once they are merged.
