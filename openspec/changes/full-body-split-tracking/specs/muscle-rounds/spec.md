## ADDED Requirements
### Requirement: Untrained muscle is recommended
With the full body split, the app SHALL name the muscle trained last and recommend one not yet trained in this round.

#### Scenario: After a chest day
- **WHEN** a chest session with a logged set is finished
- **THEN** Today says Chest was last and recommends Thighs

### Requirement: Any muscle can be picked
The person SHALL be able to pick any muscle, including one already done.

#### Scenario: Chest again
- **WHEN** the person taps Chest although it is done
- **THEN** today's session is the chest session and the other muscles stay untrained

### Requirement: Round
A round SHALL be complete only when every muscle was trained, after which a new round starts.

#### Scenario: Fourth muscle
- **WHEN** the last untrained muscle is finished
- **THEN** no muscle is marked done and a new round is announced
