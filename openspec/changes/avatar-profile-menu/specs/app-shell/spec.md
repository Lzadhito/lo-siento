# app-shell Delta

## MODIFIED Requirements

### Requirement: Mobile-first navigation
The app SHALL provide bottom navigation with three tabs (Home, Food, Progress), with touch targets large enough for one-handed use at 360 to 430 px width. Profile and settings SHALL be one page, opened from an avatar showing the person's initial at the top right of each screen. The avatar SHALL NOT show during setup or during a session. The app is mobile only for now; no desktop or tablet layout is required.

#### Scenario: Navigate between screens
- **WHEN** the user taps an item in the bottom navigation at 390 px width
- **THEN** the matching screen opens and the tapped item is shown as active

#### Scenario: Open profile and settings
- **WHEN** the user taps the avatar at the top right
- **THEN** one page opens with the profile form and the settings, and the old settings address opens the same page

#### Scenario: Fits the phone
- **WHEN** Home, Food, Progress or the profile page is shown at 360, 390 or 430 px width
- **THEN** nothing scrolls sideways

#### Scenario: Notched phones
- **WHEN** the app runs on a phone with a bottom safe-area inset
- **THEN** the navigation is not covered by the system gesture bar
