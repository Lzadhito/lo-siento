# Design

## Decisions
- **One rest for the session.** The end time moves from the exercise card to the session screen, so two exercises can't both show a bar. The last set of an exercise ends any rest, as no next set is waiting.
- **In a Portal.** A card keeps a transform after its pop animation, which traps `position: fixed` (same as FB-031).
- **The whole row opens the correction**, with a pencil as the hint. Nothing is saved until Save, so a stray tap is harmless.
- **The weight follows only when it came from the wrong set.** That is: the last logged set was corrected, and the weight for the next set is still what that set led to. A weight picked by hand stays. During calibration, set 1 is judged again with the same rule.
- **A weight change carries forward.** Most people use one weight for all sets, so changing each row by hand would be extra taps. A set that was changed itself keeps its weight.
- **One line per set (FB-047).** Column headings replace the words in each row, and the rows use the card's side padding. The − and + are 22 px circles, the gap between kg and reps is 28 px (12 px elsewhere), and the numbers have no box, so the row has air. Their tap area is bigger than what shows: 36 by 44 px.

## Risks / Trade-offs
- [After "My form broke down" the next weight was eased, and that answer isn't stored] → the next weight stays as it was when set 1 is corrected.
