# Design

## Decisions
- **Only moves that fit the back-friendly rule.** Bench press and hip thrust have the back on a bench. In a small lab study of seven men, the row hanging under a bar loaded the lower back least of three rows, and the standing bent-over barbell row loaded it most ([Fenwick 2009](https://pubmed.ncbi.nlm.nih.gov/19197209/)). So the first is in and the second is out. The kneeling landmine press makes it harder to arch the lower back than a standing overhead press ([coach's guide](https://www.aol.com/lifestyle/shoulder-injuries-common-presses-safer-181800309.html), not a study). The landmine squat holds the load in front, like the goblet squat already in session B.
- **A separate Barbell pick, plus swaps.** A and B stay as they are, so saved loads and the rotation don't move. Like every focus session, it counts for the week and doesn't change what comes next.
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

Stand-ins are looked up by program slot today, so a list item that is itself a replacement finds none. The lookup must use the slot it replaces.

## Risks / Trade-offs
- [A phone still on the old version doesn't know "barbell"] → it must fall back to a normal session, checked by a test.
- [No 1.25 kg plates at the gym] → any weight can be typed (FB-035).
- [Photos] → use the public-domain set where the move matches, otherwise "Photo coming soon".
- [`session-focus` isn't archived] → this change adds its own capability and doesn't edit that requirement.
