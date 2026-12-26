# app-shell Specification

## Purpose
The installable, offline-capable shell that every Side Quest screen lives in: it opens without signal, installs to the home screen, and is comfortable to use one-handed on a phone.

## Requirements

### Requirement: Installable app
The app SHALL be installable to a phone's home screen with a name, icon and standalone display, so it opens like a native app without browser chrome.

#### Scenario: Install metadata present
- **WHEN** the app is opened in a browser that supports installing web apps
- **THEN** it offers installation and, once installed, opens in standalone mode with the Side Quest name and icon

### Requirement: Offline after first visit
After one successful online visit, the app shell and all static content SHALL load with no network connection.

#### Scenario: Reload with no signal
- **WHEN** the user has visited the app once online and then reloads it with the network off
- **THEN** the app shell and its screens load normally

#### Scenario: No network needed for local features
- **WHEN** the network is off
- **THEN** every feature available in this checkpoint works, and no error about connectivity is shown

### Requirement: Direct links open the right screen
Opening or reloading the app at any known screen URL SHALL show that screen, not an error or the home screen.

#### Scenario: Reload on a deep link
- **WHEN** the user reloads the app while on the profile screen URL
- **THEN** the profile screen is shown

#### Scenario: Deep link while offline
- **WHEN** the user opens a known screen URL with the network off after a first visit
- **THEN** that screen is shown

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

### Requirement: No network calls beyond its own files
In this checkpoint the app SHALL make no network requests other than loading its own static files.

#### Scenario: No outbound requests
- **WHEN** the app is used through a full profile setup
- **THEN** no request is sent to any host other than the one serving the app

### Requirement: App asks for persistent storage
The app SHALL request persistent storage on first run, and SHALL keep working if the request is refused or unsupported.

#### Scenario: Request refused
- **WHEN** the browser refuses persistent storage
- **THEN** the app continues normally and shows no error or blame message

#### Scenario: Not supported
- **WHEN** the browser has no persistent storage support
- **THEN** the app starts normally

### Requirement: Updates are visible
The app SHALL tell the user when a new version is ready and SHALL reload into it only when the user agrees.

#### Scenario: New version ready
- **WHEN** a new version finishes installing in the background
- **THEN** a short prompt offers to reload and nothing reloads on its own

#### Scenario: Prompt dismissed
- **WHEN** the user dismisses the prompt
- **THEN** the current session continues on the old version

### Requirement: Light or dark look
Settings SHALL offer one Dark mode switch for this phone: off is Light (the `arcade` theme), on is Dark (the `arcade-dark` theme). Light SHALL be the default, whatever the phone's own dark mode says. The choice SHALL persist on the phone across reloads. A look stored by older builds (`cartoon`, `cupcake`, `playful`) SHALL read as Light. Fonts SHALL ship with the app so the look works offline. Motion SHALL be off when the OS asks for reduced motion, and SHALL never shake. Red SHALL never mark a missed session or an error.

#### Scenario: Default
- **WHEN** the person never flipped the switch, even on a phone set to dark mode
- **THEN** the app uses the Light theme and nothing scrolls sideways at 360 px

#### Scenario: Switch to Dark
- **WHEN** the person turns on Dark mode in Settings and reloads the app
- **THEN** every screen shows the Dark theme and the switch stays on

#### Scenario: Old look saved
- **WHEN** an older build stored Cartoon, Calm or Playful and the app updates
- **THEN** the app shows the Light theme and the Dark mode switch is off

### Requirement: Illustrated app icon
The installed app and the browser tab SHALL use an illustrated crown icon with no letters. The crown SHALL stay whole when a phone cuts the icon into a circle.

#### Scenario: Round icon
- **WHEN** an Android phone shows the maskable icon as a circle
- **THEN** no part of the crown is cut off

### Requirement: Avatar wears the crown
The person's own avatar at the top right and on Profile SHALL wear their current crown, for a ready-made avatar and for a letter. It SHALL NOT cover the page title or the tabs at 360 px.

#### Scenario: Before the first workout
- **WHEN** a person has no steps
- **THEN** the avatar shows without a crown
