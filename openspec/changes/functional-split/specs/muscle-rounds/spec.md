# Spec Delta

## ADDED Requirements

### Requirement: Rounds of the functional split
The functional split SHALL follow the same rounds as the full body split, with its four days in place of muscles.

#### Scenario: After a push day
- **WHEN** a Push session with a logged set is finished
- **THEN** Push is marked done and Climb is suggested

#### Scenario: Switch to Quick and back
- **WHEN** a person with two days done switches to Quick, trains, and switches back
- **THEN** the same two days are done

### Requirement: A day that doesn't fit today waits
When the quick check leaves fewer than 3 moves of a split day, the app SHALL suggest the next untrained day that fits, and SHALL NOT let the other be picked today or mark it done.

#### Scenario: Knee hurts on Climb day
- **WHEN** Climb is next and the quick check says a knee hurts and the legs rest
- **THEN** Pull is suggested, Climb can't be tapped, and Climb stays untrained

#### Scenario: Knee hurts on Legs day
- **WHEN** Legs of the full body split is next and the legs rest today
- **THEN** Back is suggested

#### Scenario: Only Climb is left
- **WHEN** the other three days are done and the legs rest today
- **THEN** a trained day that fits is suggested and the round stays open
