## ADDED Requirements

### Requirement: Motion on Food
Logging or removing food SHALL roll "Left today" to its new value and move the entry in or out of the list. The movement SHALL be the same for every amount, SHALL never delay a tap, and reduced motion SHALL turn it off.

#### Scenario: Two meals in a row
- **WHEN** the person logs a second meal while the first one still moves
- **THEN** both are in the list, and the number ends at the right value
