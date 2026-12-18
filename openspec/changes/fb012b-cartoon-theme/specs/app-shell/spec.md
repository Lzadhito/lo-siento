# app-shell Delta

## MODIFIED Requirements

### Requirement: Look choice
Settings SHALL offer a look choice for this phone: Cartoon (a custom daisyUI theme with bold outlines, a display font, and short happy motion; the default) or Calm (the cupcake theme). The choice SHALL persist on the phone across reloads. A choice stored as `playful` by older builds SHALL read as Cartoon. Fonts SHALL ship with the app so the look works offline. Cartoon motion SHALL be off when the OS asks for reduced motion, and SHALL never shake. Red SHALL only be a decorative accent and never mark a missed session or an error.

#### Scenario: Default
- **WHEN** the person never picked a look
- **THEN** the app uses the cartoon theme and nothing scrolls sideways at 360 px

#### Scenario: Pick Calm
- **WHEN** the person picks Calm in Settings and reloads the app
- **THEN** every screen shows the calm cupcake theme

#### Scenario: Pick Playful
- **WHEN** an older build stored the Playful choice and the app updates
- **THEN** the app shows the cartoon theme and Settings marks Cartoon as picked
