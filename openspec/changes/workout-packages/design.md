# Design

## Functional strength
Five load slots each, 10-12 reps unless noted. Warm-up, core section and zone 2 cardio stay as in every session.

| Slot | 1 | 2 | 3 |
|---|---|---|---|
| Legs | Goblet squat to bench | **Dumbbell step-up** | **Split squat** |
| Hips | Glute bridge (hip thrust offer) | Stability ball leg curl | Glute bridge (hip thrust offer) |
| Push | Incline push-up | Half-kneeling landmine press | Standing cable chest press |
| Pull | Seated cable row | Lat pulldown | **One-arm dumbbell row** |
| Carry or brace | Farmer carry, 30 s | Pallof press, per side | Suitcase carry, 20 s per side |

Bold is new. Every session is full body, so it suits any weekly goal: at 2 or more a week each main movement is trained at least twice. The choice and order are a coaching pick **(assumption)**.

### New exercises (start loads per hand, all **assumptions**)
| Move | Group | Tier 1 | Tier 2 | Flags |
|---|---|---|---|---|
| Dumbbell step-up | Legs | bodyweight | bodyweight | not knee-friendly, uses_hands, loads_back |
| Split squat | Legs | bodyweight | bodyweight | not knee-friendly, uses_hands, loads_back |
| One-arm dumbbell row, hand and knee on a bench | Upper back | 8 kg | 4 kg | uses_hands, loads_back |

- None gets the "Not safe for back pain" chip: loads are light and the row has a hand and knee on the bench. On a "Back hurts" day they give way like every `loads_back` move. **Needs Dito's safety sign-off.**
- Knee pain today rests the legs as now. In knee mode the step-up and split squat give way to the squat to bench. That is new: today `knee_friendly` only filters what Swap offers, so it needs a test.
- Low step first. The split squat keeps both feet on the floor.
- Pictures: free-exercise-db has the step-up and the row. Its dumbbell split squat has the back foot on a bench, a harder move, so ours gets a drawing.

### Why these, and what we don't claim
Search summaries only, the papers couldn't be opened here:
- In a trial of 30 older adults, functional training improved walking and stand-up-and-go more, and weights and machines improved strength more ([PMC11091347](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11091347/)). So the app says "for everyday moves", never "better".
- ACSM's 2026 update stresses training all major muscle groups at least twice a week and a plan you stick with, over equipment type ([ACSM](https://acsm.org/resistance-training-guidelines-update-2026/)).
- "Functional muscle" isn't a muscle group. The package trains movements.
- No loaded twisting (wood chop): it moves the lower back under load. The Pallof press and suitcase carry train resisting it.

## Rules
- **Turn:** the session after the last finished one of this package, by `finished_at`. None yet: session 1. No weekdays, nothing about missed ones.
- **Doing something else:** a single-day pick, class or walk counts for the week and doesn't move the package.
- **Switching:** loads belong to exercises, so they carry over. Coming back continues where the person was.
- **Shorter week (FB-039):** unchanged. It may recommend Upper body or Legs & glutes, and the package waits its turn.
- **Quick check:** knee and back rules work per exercise, as in A and B. A hurt hand turns a package session into Legs & glutes, knee and hand together into Core, as for the other picks.
- **Weak muscles:** the extra set applies. No exercise is added, each session already covers the body.
- **Pregnant or breastfeeding:** same as A and B, no heavy moves in the package.

## Data
- `workout_sessions.focus` already is free text. A package session stores `functional_1`, `functional_2` or `functional_3` there, so history, resume and sync need no new column. `nextTemplate` ignores rows with a focus, so A and B keep their place.
- `profiles.workout_package text null`, with an id-only check like `avatar`. Null is Full body. An id the app doesn't know reads as null.
- `findFocus` learns package sessions, but they don't show up as single-day tabs.

## Screen
- The first tab is still "Recommended". The card title becomes "Functional strength" with "1 of 3".
- Next to the title, a "Change" button opens a daisyUI modal: one photo card per package with its name and one short line. The current one is marked.
- The single-day Functional tab stays.

## Alternatives
- A setting in Profile only: hidden from where the workout starts.
- Making the package another tab: tabs are for one day, a package lasts.
