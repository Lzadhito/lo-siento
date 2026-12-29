## ADDED Requirements

### Requirement: Poke from the feed
A person SHALL poke a quiet friend with one tap, offline too. It SHALL share the limit of one question per friend per day, and the same friend SHALL NOT be offered again for 3 days.

#### Scenario: Poked
- **WHEN** A taps Poke on B's card
- **THEN** the card says "Poked!" for the rest of the day

### Requirement: What the poked friend sees
The friend SHALL see who poked them and answer with "I'm in", "Later today" or "Next time". They SHALL NOT see a number of days.

#### Scenario: Reading a poke
- **WHEN** B opens the app after A poked them
- **THEN** B sees "A poked you! Up for a workout?" and nothing about how long it has been
