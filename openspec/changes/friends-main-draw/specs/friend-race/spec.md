## ADDED Requirements

### Requirement: Race a friend you pick
A person SHALL challenge an active friend to be first to a number of workouts. It SHALL start only when the friend agrees, and the friend SHALL be able to suggest another number, which the first person then accepts.

#### Scenario: Another goal
- **WHEN** A suggests 5 and B suggests 3
- **THEN** the race starts at 3 once A agrees

### Requirement: Fair counting
Only workouts that count, from the day the race starts, SHALL move a racer, at most one a day. The server SHALL work it out.

#### Scenario: Two workouts in one day
- **WHEN** A lifts in the morning and walks in the evening
- **THEN** A moves one step

### Requirement: Only the two racers
A race SHALL be readable only by the two people in it, and SHALL end for both when either leaves or the friendship ends.

#### Scenario: Another friend
- **WHEN** C is friends with both A and B
- **THEN** C can't see that they race

### Requirement: Race tab
Friends SHALL always show the tabs Feed, Race and People, in that order. With no race on, Race SHALL show a button to start one.

#### Scenario: No race yet
- **WHEN** a person without races opens Race
- **THEN** the tab is there, with "Start a race"
