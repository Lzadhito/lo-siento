# app-shell Delta

## ADDED Requirements

### Requirement: Look choice
Settings SHALL offer a look choice for this phone: Calm (the cupcake theme, default) or Playful (a custom daisyUI theme with bold outlines and short motion). The choice SHALL persist on the phone across reloads. Playful motion SHALL be off when the OS asks for reduced motion, and SHALL never shake or use red.

#### Scenario: Pick Playful
- **WHEN** the person picks Playful in Settings and reloads the app
- **THEN** every screen shows the playful theme and nothing scrolls sideways at 360 px

#### Scenario: Default
- **WHEN** the person never picked a look
- **THEN** the app uses the calm cupcake theme
