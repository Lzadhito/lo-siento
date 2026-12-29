## ADDED Requirements

### Requirement: Landing page for new visitors
The app SHALL show a public page at `/welcome` that shows strength levels, the friends feed, poking, training together and racing, and offers "Start your quest" (setup) and "Have an account? Sign in" (`/login`). It SHALL NOT use judgment wording, name real people, or promise notifications.

#### Scenario: Start
- **WHEN** a visitor taps "Start your quest"
- **THEN** setup opens

#### Scenario: Sign in
- **WHEN** a visitor taps "Have an account? Sign in"
- **THEN** the login screen opens

#### Scenario: Trying a button
- **WHEN** a visitor taps "Poke Rio" or a high five on the page
- **THEN** the button shows it was tapped, and nothing is saved or sent

### Requirement: Shown only to browser visitors without a profile
Any app screen opened in a browser with no profile on the phone SHALL lead to `/welcome`. The app opened from the home screen SHALL go to setup. Someone with a profile SHALL never be sent to the page, and can still open it. An account waiting for its data SHALL still go to `/login`.

#### Scenario: New browser visitor
- **WHEN** someone with no profile opens the site in a browser
- **THEN** the landing page shows

#### Scenario: From the home screen
- **WHEN** the installed app opens with no profile
- **THEN** setup shows

#### Scenario: Returning user
- **WHEN** someone with a profile opens the site
- **THEN** Home shows

### Requirement: Safety note and footer
The page SHALL say the app is for healthy adults, is not medical advice, and to ask a doctor first with pain, an injury, pregnancy or a health condition. The footer SHALL show the lzadhito™ mark and a copyright line.

#### Scenario: End of the page
- **WHEN** the visitor scrolls to the end
- **THEN** the safety note and the lzadhito™ footer show

### Requirement: Works offline and on phones
The page SHALL load offline after one visit, SHALL load no files from other hosts, and SHALL fit 360 to 430 px with nothing scrolling sideways.

#### Scenario: Offline reload
- **WHEN** a visitor reloads the page offline after one visit
- **THEN** the page and its pictures load
