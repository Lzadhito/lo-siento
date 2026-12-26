## MODIFIED Requirements

### Requirement: Mobile-first navigation
The app SHALL show three tabs, Home, Food and Friends, right under the title of those three screens, with touch targets large enough for one-handed use at 360 to 430 px width. An avatar with the person's initial SHALL sit at the top right of each screen and open a menu with Profile, Achievements and Settings. The avatar SHALL NOT show during setup or during a session. The app is mobile only for now; no desktop or tablet layout is required.

#### Scenario: Navigate between screens
- **WHEN** the user taps a tab at 390 px width
- **THEN** the matching screen opens and the tapped tab is shown as active

#### Scenario: Open profile or settings
- **WHEN** the user taps the avatar at the top right
- **THEN** a menu shows Profile, Achievements and Settings, picking one opens that page and closes the menu, and tapping outside closes it

#### Scenario: Fits the phone
- **WHEN** Home, Food, Friends, Profile or Settings is shown, with or without the avatar menu open, at 360, 390 or 430 px width
- **THEN** nothing scrolls sideways

#### Scenario: Notched phones
- **WHEN** the app runs on a phone with a notch or a bottom safe-area inset
- **THEN** the tabs are not covered by the system bars

## ADDED Requirements

### Requirement: Friends tab
The Friends tab SHALL show to everyone, also signed out or with no friends yet, where the page offers the next step (sign in or invite). When a high five, question or friend request waits for an answer, the tab SHALL show a small dot with no number and never in red. The dot SHALL go away once the page is opened. It SHALL work without signal from what is on the phone.

#### Scenario: Someone asked
- **WHEN** a friend asked "Moving today?" and the phone has synced
- **THEN** the Friends tab shows a dot on Home and Food

#### Scenario: Nothing to answer
- **WHEN** nobody is waiting for an answer
- **THEN** the tab looks like the others, with no message about it
