# Design

- **Same table as exercise swaps.** `from_exercise` and `to_exercise` are plain text, so a core swap syncs and works offline like the others. An app version that doesn't know bundles ignores the row and shows the default.
- **A bundle has a lead move**, the one it is named after. Without it today, the bundle isn't offered, so a sore hand never gets a "Hang + leg raise" without hanging.
- **The bent-knee raise, not the straight-leg one.** It is the one we have a photo for and the easier start. The straight-leg version is a cue.
- **No logging.** Core stays "do it and tap Done", so nothing is asked per set.

## Risks / Trade-offs
- [A bundle move is also in a Core or Grip & core session] → it drops out of the bundle, so nothing is done twice.
