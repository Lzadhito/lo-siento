## ADDED Requirements

### Requirement: Color palettes
Settings SHALL offer five colors for this phone: Blue, Grape, Berry, Mint and Peach. Blue SHALL be the default. A color SHALL work with both Light and Dark, and picking one SHALL NOT change the Dark mode switch. The choice SHALL persist on the phone across reloads and work offline. The colors for done, warnings, errors and the gold main button SHALL be the same in every palette. In Light the page background SHALL be plain and near white in every palette.

#### Scenario: Pick a color
- **WHEN** the person taps Grape in Settings and reloads the app
- **THEN** every screen uses the Grape colors and Grape is still picked

#### Scenario: Color in Dark
- **WHEN** Mint is picked and the person turns on Dark mode
- **THEN** the app shows the dark version of Mint

#### Scenario: Never picked
- **WHEN** the person never picked a color, or the stored one is unknown
- **THEN** the app is Blue
