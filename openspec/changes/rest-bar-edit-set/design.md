# Design

## Decisions
- **One rest for the session.** The end time moves from the exercise card to the session screen, so two exercises can't both show a bar. The last set of an exercise ends any rest, as no next set is waiting.
- **In a Portal.** A card keeps a transform after its pop animation, which traps `position: fixed` (same as FB-031).
- **The whole row opens the correction**, with a pencil as the hint. Nothing is saved until Save, so a stray tap is harmless.
- **The weight follows only when it came from the wrong set.** That is: the last logged set was corrected, and the weight for the next set is still what that set led to. A weight picked by hand stays. During calibration, set 1 is judged again with the same rule.

## Risks / Trade-offs
- [After "My form broke down" the next weight was eased, and that answer isn't stored] → the next weight stays as it was when set 1 is corrected.
