## MODIFIED Requirements

### Requirement: Safe facts only
For the last 14 days, the feed SHALL show per finished workout of a friend who shares: friend name, finish time and kind. A gym session SHALL also show session name, number of exercises and number of sets. It SHALL NOT expose weights, set details, swaps, pain checks, doubts, body data, food, check-ins, rewards or photos. This SHALL hold in the database, not only in the UI.

#### Scenario: Friend reads raw tables
- **WHEN** B queries A's `workout_sessions`, `set_logs` or `class_logs` directly while A shares with friends
- **THEN** no rows are returned; only the feed function returns A's safe facts

### Requirement: Cheers on friend sessions
A person SHALL cheer a friend's feed item with a high five or the existing emoji set. The server SHALL reject a cheer on an item the sender can't see. Received cheers SHALL show who sent them.

#### Scenario: Cheer offline
- **WHEN** B cheers A's session with no network
- **THEN** the cheer shows right away and is sent when the phone is back online

## ADDED Requirements

### Requirement: Classes and walks in the feed
A class or walk SHALL show only its kind, and only after its owner agreed to share those. Its name, minutes, effort, body parts and notes SHALL never leave the owner's data.

#### Scenario: Shared before this change
- **WHEN** A already shared sessions, hasn't answered the new question and logs a class
- **THEN** B's feed does not show the class

### Requirement: High five back
The owner of a workout SHALL be able to answer a high five with one tap. When both hands are in, both people SHALL see a short celebration once. A high five without an answer SHALL show no message about it.

#### Scenario: Both hands
- **WHEN** B high fives A's workout and A taps back
- **THEN** both see the clap once

#### Scenario: Nobody to answer
- **WHEN** A tries to send a hand back to someone who never cheered that workout
- **THEN** the server rejects it

### Requirement: Friends on Home
Home SHALL show at most one friends card, with the newest thing that can be answered. With nothing to answer, or no friends, it SHALL show no card.

#### Scenario: Two friends trained
- **WHEN** two friends finished a workout today
- **THEN** Home shows the newest one and a link to the rest
