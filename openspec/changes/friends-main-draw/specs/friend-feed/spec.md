## MODIFIED Requirements

### Requirement: No ranking or judgment
The feed SHALL be ordered by time. It SHALL NOT rank friends, count their workouts or show streaks. The only thing it SHALL say about time away is how many days a quiet friend has been quiet.

#### Scenario: Friend with a private walk
- **WHEN** a friend's last shared workout was 9 days ago and a walk they don't share was yesterday
- **THEN** nothing about being quiet shows

## ADDED Requirements

### Requirement: Level ups in the feed
A workout that raised a strength level SHALL say which muscle group and level, only while its owner shares sessions and progress.

#### Scenario: Progress not shared
- **WHEN** a friend shares sessions but not progress and a level went up
- **THEN** the card says they finished a workout, with nothing about the level

### Requirement: Quiet friends
A friend who shares sessions and whose last shared workout was 4 to 30 days ago SHALL show in the feed with the number of days and a Poke button, unless they turned that off. At most 3 SHALL show. This SHALL hold in the database.

#### Scenario: Switched off
- **WHEN** the friend turns off "Friends can see when I'm quiet"
- **THEN** no phone gets the day of their last workout

### Requirement: Trained together
A day on which a friend and I both trained SHALL show as a card. The feed SHALL NOT say that two of my friends trained together.

#### Scenario: Two friends of mine
- **WHEN** Bo and Cy train together and both are my friends
- **THEN** I see their two workouts and nothing that links them

### Requirement: Open a workout
Tapping a friend's workout SHALL show its exercises and number of sets, or the sport and its minutes. Weights and reps SHALL show only while the friend shares progress. This SHALL hold in the database.

#### Scenario: Progress not shared
- **WHEN** a friend shares sessions but not progress
- **THEN** each exercise shows its sets, and no weight or reps leave the server

### Requirement: Levels on a profile
A friend's profile SHALL show their strength levels while they share progress, by the same rule as their own.

#### Scenario: Progress not shared
- **WHEN** a friend does not share progress
- **THEN** no level and no set it comes from leaves the server

### Requirement: Crown and achievements on a profile
A friend's profile SHALL show their crown and the achievements they earned while they share progress. It SHALL NOT show food achievements, dates or what is still ahead.

#### Scenario: Progress switched off
- **WHEN** a friend turns off sharing their progress
- **THEN** neither the crown nor any achievement leaves the server
