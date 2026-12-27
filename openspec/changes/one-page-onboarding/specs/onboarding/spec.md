## ADDED Requirements

### Requirement: One page
Onboarding SHALL ask everything on one page with one button at the end: nickname, birth year, height, weight, sex, training days, level, back and knee problems, reminder and treat. Short answers SHALL sit two to a row. Back and knee problems SHALL carry an icon next to their words. Training days, the reminder and the treat SHALL be optional.

#### Scenario: Short answers
- **WHEN** the page is shown on a phone
- **THEN** nickname and birth year share a row, and so do height and weight

#### Scenario: Finish
- **WHEN** every required answer is valid and the person taps the button
- **THEN** the profile is saved and Home is shown with a card that starts the first session

### Requirement: Checked together
The page SHALL NOT be saved until every required answer is valid, using the same rules as the profile. It SHALL say what is wrong in plain words next to each question and move to the first one.

#### Scenario: Under 18
- **WHEN** the person enters a birth year that makes them 16 and taps the button
- **THEN** nothing is saved and the page says why

#### Scenario: Nothing filled in
- **WHEN** the person taps the button on an empty page
- **THEN** each required question says what it needs and the nickname field is focused

### Requirement: Short reason for personal questions
One short line SHALL say what sex and the body numbers are used for.

#### Scenario: Why
- **WHEN** the page is shown
- **THEN** a line says they set the starting weights and daily calories

### Requirement: Pregnant or breastfeeding
The pregnant-or-breastfeeding toggle SHALL show only when Female is picked, off by default.

#### Scenario: Female picked
- **WHEN** the person picks Female
- **THEN** the toggle appears, off

### Requirement: Training days set sessions and this week's plan
The person SHALL be able to pick the days (Monday to Sunday) they mean to train, or none. The number of days SHALL become sessions per week, and the days SHALL become this week's plan. With no days, sessions per week SHALL start at 2, no plan is made, and a picked reminder SHALL say that it needs training days.

#### Scenario: Three days
- **WHEN** the person picks Monday, Wednesday and Saturday and finishes
- **THEN** sessions per week is 3 and the Home week plan shows those days

#### Scenario: No routine yet
- **WHEN** the person picks no days and finishes
- **THEN** sessions per week is 2 and Home names the next good day

## MODIFIED Requirements

### Requirement: Onboarding before anything else
When the phone has no finished onboarding, the app SHALL show onboarding when an app screen is opened and SHALL NOT let the person reach app screens, except signing in from the onboarding page. Public pages owned by other capabilities (the landing page, privacy, login) stay reachable. Once onboarding is finished, the app SHALL open straight into Home and SHALL NOT show onboarding again.

#### Scenario: New phone
- **WHEN** the app opens on a phone with no profile
- **THEN** the onboarding page is shown and Home, Food, Profile and Settings are not reachable

#### Scenario: Finished
- **WHEN** onboarding was finished earlier and the app opens
- **THEN** Home is shown

#### Scenario: Profile from an older build
- **WHEN** the phone has a valid profile saved before onboarding existed
- **THEN** onboarding is treated as finished and Home is shown

### Requirement: Level with a recommendation
Onboarding SHALL preselect the recommended level for the picked sex, show the short reason of the picked level, and show a steady-beats-hard line before a level is picked. The recommendation SHALL follow the sex until the person picks another level.

#### Scenario: Recommended
- **WHEN** Female is picked and no level was picked
- **THEN** the recommended level is already picked and marked, and the person can pick another

### Requirement: Saved as you go, offline
Each answer SHALL be saved on the phone as it is given, with no network needed. Reopening the app before finishing SHALL show the page with the answers kept.

#### Scenario: Closed halfway
- **WHEN** the person closes the app after a few answers with the network off and opens it again
- **THEN** the page shows those answers

### Requirement: No partner step
Onboarding SHALL NOT ask about a partner, a household or sharing. It SHALL say in one line that people can find the person by nickname, that friends they accept see their sessions, and that Profile changes it.

#### Scenario: Full run
- **WHEN** a person fills in the page
- **THEN** nothing asks about a partner or sharing, and the line about the nickname and accepted friends is shown

### Requirement: Guest use with sign-in later
Onboarding and the app SHALL work fully without an account. The onboarding page SHALL offer a small "Have an account? Sign in" link. For a person not signed in, the app SHALL offer sign-in on the session recap ("Save your progress", until signed in or closed once) and where free-text food would get an AI estimate, and SHALL never block other features behind it.

#### Scenario: Guest finishes first session
- **WHEN** a person who is not signed in finishes their first session
- **THEN** the recap offers "Save your progress" with Google sign-in, and closing it changes nothing else

#### Scenario: Guest logs food without numbers
- **WHEN** a person who is not signed in looks at the free-text food entry
- **THEN** the app says estimates need an account and offers sign-in, and the entry still saves without numbers

#### Scenario: Sign in from Welcome
- **WHEN** a person taps "Have an account? Sign in"
- **THEN** the sign-in flow opens and no profile is made

### Requirement: Mobile, one-handed
The page SHALL fit 360 to 430 px wide with no sideways scroll, also with every message showing.

#### Scenario: Small phone
- **WHEN** the page is shown at 360 px wide
- **THEN** nothing scrolls sideways

## REMOVED Requirements

### Requirement: Steps in a fixed order
**Reason**: There are no steps any more.
**Migration**: See "One page".

### Requirement: Validation per step
**Reason**: The page is checked at once.
**Migration**: See "Checked together".

### Requirement: Why we ask
**Reason**: One line covers all of them.
**Migration**: See "Short reason for personal questions".

### Requirement: Pregnant or breastfeeding on the Sex step
**Reason**: There is no Sex step.
**Migration**: See "Pregnant or breastfeeding".

### Requirement: Your week sets sessions and this week's plan
**Reason**: There is no Your week step.
**Migration**: See "Training days set sessions and this week's plan".

### Requirement: Done leads to the first session
**Reason**: There is no Done step.
**Migration**: See "One page".
