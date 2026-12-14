# Spec Delta

## Purpose

Gives users an installable app that opens and works at the gym with no signal, and gives developers gates that prove it.

## ADDED Requirements

### Requirement: App is installable and opens offline
The app SHALL be installable to the home screen and SHALL open and render its screens after one online visit, with the network off.

#### Scenario: Open with no network
- **GIVEN** the app was loaded once online
- **WHEN** the device goes offline and the app is reopened
- **THEN** the app shell and program content render without errors

#### Scenario: Only shell and content are cached
- **WHEN** the app finishes its first install
- **THEN** the app shell and content are cached, and no exercise media is downloaded

### Requirement: App asks for persistent storage
The app SHALL request persistent storage on first run, and SHALL keep working if the request is refused.

#### Scenario: Request refused
- **WHEN** the browser refuses persistent storage
- **THEN** the app continues normally and shows no error or blame message

### Requirement: Layout fits phones
The app SHALL be usable one-handed at widths from 360 to 430 px, using Framework7 components.

#### Scenario: Narrow phone
- **WHEN** the app renders at 390 px wide
- **THEN** content does not scroll sideways and primary buttons are large enough to tap

### Requirement: Quality gates run clean
The project SHALL provide `typecheck`, `test` and `build` commands that succeed on a fresh checkout.

#### Scenario: Fresh checkout
- **WHEN** dependencies are installed and the three commands run
- **THEN** all three exit with success
