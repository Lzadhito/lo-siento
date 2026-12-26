## ADDED Requirements

### Requirement: Make and join a crew
A person SHALL make a crew of 2 to 6 people by picking an emoji and friends to invite. Before joining, the invited person SHALL see who is in it and what members can see. Nobody SHALL be added without accepting, and anyone SHALL be able to leave at any time without a notification to the others.

#### Scenario: Accept
- **WHEN** B taps Join
- **THEN** B's workout days from then on can add tiles

#### Scenario: Members who aren't friends
- **WHEN** B and C are in A's crew but aren't friends
- **THEN** B sees C's name and the shared picture, and none of C's feed

### Requirement: Shared picture
Each workout day of a member SHALL uncover one tile, up to that member's own weekly target per week. The picture SHALL have no deadline, and a tile SHALL never be taken away. A tile from a Together day SHALL be gold.

#### Scenario: Extra workouts
- **WHEN** a member with a target of 2 works out on a third day that week
- **THEN** no extra tile is added and the workout still counts for that member

#### Scenario: Quiet week
- **WHEN** a week ends with the picture unfinished
- **THEN** it continues the next week with every tile kept

### Requirement: No counts per person
The crew screen SHALL show faces only on tiles added today. It SHALL NOT show tiles per person, a ranking, or who hasn't added one. The database SHALL NOT return these to members.

#### Scenario: Reading the data
- **WHEN** a member reads the crew data directly
- **THEN** older tiles carry no owner

### Requirement: Finish together
When the last tile is uncovered, every member SHALL see one celebration, the picture SHALL go in the crew album, and members SHALL vote with one tap on a treat from a fixed list. A new picture SHALL start with the next workout day.

#### Scenario: Vote
- **WHEN** two of three members tap "Movie night"
- **THEN** the album shows the picture with "Movie night"
