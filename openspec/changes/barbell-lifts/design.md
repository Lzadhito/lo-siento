# Design

## Decisions
- **Everything is in the app, back-safe is personal** (owner's decision, 26 Dec). Heavy lifts carry `heavy_back`, and one check (`heavyLifts`) decides for the plan, the tabs and Swap.
- **What counts as back-friendly.** Bench press and hip thrust have the back on a bench. In a small lab study of seven men, the row hanging under a bar loaded the lower back least of three rows, and the standing bent-over barbell row loaded it most ([Fenwick 2009](https://pubmed.ncbi.nlm.nih.gov/19197209/)). So the first is for everyone and the second is a heavy lift. The kneeling landmine press makes it harder to arch the lower back than a standing overhead press ([coach's guide](https://www.aol.com/lifestyle/shoulder-injuries-common-presses-safer-181800309.html), not a study). The landmine squat holds the load in front, like the goblet squat already in session B.
- **Two lists instead of one that changes per person.** Barbell is the same for everyone, so nobody gets a session with holes in it.
- **The switch is stored like the screening**, as a row in `pain_checks` with no session. It syncs, stays as private as the other pain answers, and needs no migration. The latest row counts.
- **Pregnant or breastfeeding: heavy lifts are off.** A cautious pick, not from a source.
- **Separate picks, plus swaps.** A and B stay as they are, so saved loads and the rotation don't move. Like every focus session, it counts for the week and doesn't change what comes next.
- **Added as replacements**, so swapping, calibration and saved loads work without new code paths.
- **`equipment: "barbell"` on the exercise.** Kind is now guessed from "has a machine", which would treat a bar as a dumbbell. `equipmentKind` and `equipmentKindOf` become one function.
- **Rack and landmine are listed as machines**, so "not found" works for gyms without a landmine.
- **Hip thrust takes weight.** It leaves `BODYWEIGHT_ONLY`. It still opens only when the bridge is easy. The first weighted step is a 10 kg bar. This also applies in session A.
- **Total weight, bar included.** One number to read off. The app says so under the weight, because bars differ (10, 15 or 20 kg).
- **Bench press safety cue comes first:** use the rack's safety pins, or ask someone to spot. Thumbs around the bar.

## Safety on sore days
| Today | Barbell session |
|---|---|
| Back hurts | Landmine squat becomes the bench squat, bar row the chest-supported row, landmine press is skipped, bridge only (no hip thrust). Bench press stays |
| Hand hurts | The pick becomes Legs & glutes, as for Upper body |
| Knee hurts | Squat is skipped; the rest stays |

Powerlifting becomes Barbell on a sore back or resting-legs day, and Legs & glutes with a hurt hand.

Stand-ins were looked up by program slot, so a list item that is itself a replacement found none. The lookup now uses the slot it replaces.

## Risks / Trade-offs
- [A phone still on the old version doesn't know "barbell"] → it shows the recommended A or B for that open session; logged sets are kept.
- [No 1.25 kg plates at the gym] → any weight can be typed (FB-035).
- [Photos] → use the public-domain set where the move matches, otherwise "Photo coming soon".
- [`session-focus` isn't archived] → this change adds its own capability and doesn't edit that requirement.
