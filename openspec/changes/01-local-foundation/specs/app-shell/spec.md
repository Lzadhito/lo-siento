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

### Requirement: Static hosting works for a single-page app
The built site SHALL serve the app for any client-side route, and SHALL always revalidate the service worker and manifest.

#### Scenario: Deep link
- **WHEN** a route such as `/settings` is opened directly
- **THEN** the app loads and shows that screen

#### Scenario: Service worker freshness
- **WHEN** the service worker or manifest is requested
- **THEN** the response forbids long caching

### Requirement: App asks for persistent storage
The app SHALL request persistent storage on first run, and SHALL keep working if the request is refused or unsupported.

#### Scenario: Request refused
- **WHEN** the browser refuses persistent storage
- **THEN** the app continues normally and shows no error or blame message

### Requirement: Updates are visible
The app SHALL tell the user when a new version is ready and SHALL apply it only when the user agrees.

#### Scenario: New build available
- **WHEN** a new version is installed in the background
- **THEN** a short prompt offers to reload

### Requirement: Layout fits phones
The app SHALL be usable one-handed at widths from 360 to 430 px, using daisyUI components.

#### Scenario: Narrow phone
- **WHEN** the app renders at 390 px wide
- **THEN** content does not scroll sideways and primary buttons are large enough to tap

### Requirement: Quality gates run clean
The project SHALL provide `typecheck`, `test` and `build` commands that succeed on a fresh checkout.

#### Scenario: Fresh checkout
- **WHEN** dependencies are installed and the three commands run
- **THEN** all three exit with success
