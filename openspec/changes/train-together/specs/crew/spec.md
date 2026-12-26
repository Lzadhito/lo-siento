## ADDED Requirements

### Requirement: Make and join a crew
A person SHALL make a crew of 2 to 6 people by picking an emoji and friends to invite. Before joining, the invited person SHALL see who is in it and what members can see. Nobody SHALL be added without accepting, and anyone SHALL be able to leave at any time without a notification to the others.

#### Scenario: Accept
- **WHEN** B taps Join
- **THEN** B's workout days from then on can move the crew

#### Scenario: Members who aren't friends
- **WHEN** B and C are in A's crew but aren't friends
- **THEN** B sees C's name and the shared path, and none of C's feed

### Requirement: Shared path
Each workout day of a member SHALL move the crew one step, up to that member's own weekly target per week. A Together day between members SHALL add one more step, at most one per day. The path SHALL have no deadline and SHALL never move back.

#### Scenario: Extra workouts
- **WHEN** a member with a target of 2 works out on a third day that week
- **THEN** the crew does not move and the workout still counts for that member

#### Scenario: Quiet week
- **WHEN** a week ends with the path unfinished
- **THEN** it continues the next week from the same step

### Requirement: No counts per person
The crew screen SHALL show one marker for the whole crew and name only who moved it today. It SHALL NOT show steps per person, a ranking, or who hasn't moved it. The database SHALL NOT return these to members.

#### Scenario: Reading the data
- **WHEN** a member reads the crew data directly
- **THEN** earlier steps carry no owner

### Requirement: Finish together
When the crew reaches the end, every member SHALL see one celebration and SHALL vote with one tap on a treat from a fixed list. A new path SHALL start with the next workout day.

#### Scenario: Vote
- **WHEN** two of three members tap "Movie night"
- **THEN** the finished path shows "Movie night"
