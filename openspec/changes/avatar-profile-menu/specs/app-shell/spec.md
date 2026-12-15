# app-shell Delta

## MODIFIED Requirements

### Requirement: Mobile-first navigation
The app SHALL provide bottom navigation with three tabs (Home, Food, Progress), with touch targets large enough for one-handed use at 360 to 430 px width. An avatar showing the person's initial SHALL sit at the top right of each screen and open a menu with two options, Profile and Settings. The avatar SHALL NOT show during setup or during a session. The app is mobile only for now; no desktop or tablet layout is required.

#### Scenario: Navigate between screens
- **WHEN** the user taps an item in the bottom navigation at 390 px width
- **THEN** the matching screen opens and the tapped item is shown as active

#### Scenario: Open profile or settings
- **WHEN** the user taps the avatar at the top right
- **THEN** a menu shows Profile and Settings, picking one opens that page and closes the menu, and tapping outside closes it

#### Scenario: Fits the phone
- **WHEN** Home, Food, Progress, Profile or Settings is shown, with or without the avatar menu open, at 360, 390 or 430 px width
- **THEN** nothing scrolls sideways

#### Scenario: Notched phones
- **WHEN** the app runs on a phone with a bottom safe-area inset
- **THEN** the navigation is not covered by the system gesture bar
