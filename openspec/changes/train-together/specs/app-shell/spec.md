## MODIFIED Requirements

### Requirement: Mobile-first navigation
A bottom bar SHALL have two buttons, Journey and Friends. Journey holds Home and Food, which SHALL keep their tabs right under the title. Touch targets SHALL be large enough for one-handed use at 360 to 430 px width. An avatar with the person's initial SHALL sit at the top right of each screen and open a menu with Profile, Achievements and Settings. The avatar SHALL NOT show during setup or a session. The app is mobile only.

#### Scenario: Navigate between screens
- **WHEN** the user taps a button in the bar or a tab at 390 px width
- **THEN** the matching screen opens and what was tapped is shown as active

#### Scenario: Open profile or settings
- **WHEN** the user taps the avatar at the top right
- **THEN** a menu shows Profile, Achievements and Settings, picking one opens that page and closes the menu, and tapping outside closes it

#### Scenario: Fits the phone
- **WHEN** Home, Food, Friends, Profile or Settings is shown, with or without the avatar menu open, at 360, 390 or 430 px width
- **THEN** nothing scrolls sideways

#### Scenario: Notched phones
- **WHEN** the app runs on a phone with a notch or a bottom safe-area inset
- **THEN** the bar and the tabs are not covered by the system bars

#### Scenario: Screens with their own bottom bar
- **WHEN** Today, a session or a walk is open
- **THEN** the bar is hidden, so it never covers the Start button or the rest bar

## ADDED Requirements

### Requirement: Friends tab
The Friends button SHALL show to everyone, also signed out or with no friends yet, where the page offers the next step (sign in or invite). When a high five, question or friend request waits for an answer, it SHALL show a small dot with no number and never in red. The dot SHALL go away once the page is opened. It SHALL work without signal from what is on the phone.

#### Scenario: Someone asked
- **WHEN** a friend asked "Moving today?" and the phone has synced
- **THEN** the Friends button shows a dot on Home and Food

#### Scenario: Nothing to answer
- **WHEN** nobody is waiting for an answer
- **THEN** the tab looks like the others, with no message about it
