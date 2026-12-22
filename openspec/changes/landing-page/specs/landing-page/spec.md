## ADDED Requirements

### Requirement: Landing page for new visitors
The app SHALL show a public landing page at `/welcome` that explains, in short casual English, what Side Quest is (a pocket coach for gym beginners), its main parts (guided training sessions, food logging, consistency without judgment, a friends circle), and SHALL offer two buttons: "Get started", which opens onboarding, and "Sign in", which opens the login screen at `/login`. The page SHALL NOT use judgment wording (no "failed", debt, or streak language) and SHALL NOT name real people.

#### Scenario: Visitor reads the pitch
- **WHEN** a visitor opens `/welcome`
- **THEN** they see what the app does, a "Get started" button and a "Sign in" button, without signing in

#### Scenario: Get started
- **WHEN** the visitor taps "Get started"
- **THEN** onboarding (profile setup) opens

#### Scenario: Sign in
- **WHEN** the visitor taps "Sign in"
- **THEN** the login screen at `/login` opens

### Requirement: Shown only to browser visitors without a profile
When the app opens at any app screen in a browser tab (not the installed app) and this phone has no profile, it SHALL open the landing page instead of setup. The installed app (standalone display mode) SHALL skip the landing page and open setup or Home as before. A visitor who already has a profile on this phone SHALL never be redirected to the landing page, though they can still open `/welcome` directly.

#### Scenario: New browser visitor
- **WHEN** a visitor opens the site root in a mobile browser and no profile exists on this phone
- **THEN** the landing page is shown

#### Scenario: Installed app, first open
- **WHEN** the app is opened from the home screen in standalone mode and no profile exists
- **THEN** onboarding opens and the landing page is not shown

#### Scenario: Returning user in the browser
- **WHEN** a visitor with a profile on this phone opens the site root in a browser
- **THEN** Home opens

### Requirement: Install help
The landing page SHALL explain how to add the app to the home screen on Android (browser install prompt or menu) and on iPhone (Share, then Add to Home Screen). Where the browser offers an install prompt, the page SHALL show an "Install" button that opens it.

#### Scenario: Browser can install
- **WHEN** the browser has fired its install prompt event
- **THEN** an "Install" button is shown and tapping it opens the browser's install dialog

#### Scenario: iPhone Safari
- **WHEN** the page is opened on iPhone Safari
- **THEN** the steps "tap Share, then Add to Home Screen" are shown

### Requirement: Safety note
The landing page SHALL state that the app is for healthy adult beginners, is not medical advice, and that people with pain, injury, pregnancy or a health condition should check with a doctor first.

#### Scenario: Safety note visible
- **WHEN** the landing page is shown
- **THEN** the safety note is on the page above the footer

### Requirement: Privacy page
The app SHALL show a public privacy page at `/privacy`, reachable without a profile or sign-in, from the landing page footer and from Settings. It SHALL say in plain words what is stored on the phone, what is synced to the server and where, that friends see nothing unless the person shares it, that food descriptions are sent to an AI service only for calorie and protein estimates, and how to delete an account.

#### Scenario: Open from landing
- **WHEN** a visitor taps "Privacy" in the landing page footer
- **THEN** the privacy page opens without asking for a profile or sign-in

#### Scenario: Open from Settings
- **WHEN** a signed-in user taps "Privacy" in Settings
- **THEN** the privacy page opens

### Requirement: Public pages work offline and on phones
The landing and privacy pages SHALL load offline after one online visit, SHALL load no files from other hosts, and SHALL fit 360 to 430 px width with nothing scrolling sideways, using the current theme and daisyUI components.

#### Scenario: Offline reload
- **WHEN** a visitor has opened the site once online and reloads `/welcome` with the network off
- **THEN** the landing page loads in full, images included

#### Scenario: Fits the phone
- **WHEN** the landing or privacy page is shown at 360, 390 or 430 px width
- **THEN** nothing scrolls sideways and both entry buttons are reachable with one thumb
