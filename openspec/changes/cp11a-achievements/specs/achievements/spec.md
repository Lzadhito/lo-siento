## ADDED Requirements

### Requirement: Achievements unlock by doing
Each achievement SHALL unlock at the nth time the person does something (sessions, short sessions, complete weeks in any order, first load increase per exercise, food days, full food weeks). Nothing SHALL lock again, and no achievement SHALL depend on streaks or on not missing.

#### Scenario: Weeks don't need to be in a row
- **WHEN** the person has 4 complete weeks with gaps between them
- **THEN** "Four weeks" is unlocked

### Requirement: Achievements screen
The app SHALL show all achievements with the unlocked count, the unlock date of each unlocked one, and progress toward each one ahead.

#### Scenario: Ahead
- **WHEN** the person has finished 24 sessions
- **THEN** "Regular" shows 24 of 25

### Requirement: Reward moment
When an achievement unlocks that the person hasn't celebrated on this phone, the app SHALL show a celebration once no session is open, including the person's own unclaimed reward for a matching milestone.

#### Scenario: After finishing
- **WHEN** the person finishes their first session and has a reward for 1 session
- **THEN** the moment shows "First session" and the reward with a "Claimed" button
