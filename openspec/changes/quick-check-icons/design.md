# Design

## Decisions
- **Icons without text.** Labels under each icon would bring back the height. The names live in the legend, in the "Picked" line and in each control's accessible name.
- **Real checkboxes.** Each button is a daisyUI `btn` label around a visually hidden checkbox, so keyboard and screen reader use stay as they were.
- **48 px buttons.** Five plus gaps fit one row on a 360 px phone, and they stay easy to hit one-handed.
- **"Picked" replaces the intro line** instead of adding one, so one answer doesn't push the page down.
- **The legend renders in a Portal.** A card keeps a transform after its pop animation, which would trap a fixed sheet inside it.
