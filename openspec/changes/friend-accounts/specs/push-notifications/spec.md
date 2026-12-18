# Spec Delta

## ADDED Requirements

### Requirement: Friend push needs both sides
A "friend is working out" push SHALL be sent only when the sender turned on "Tell friends" and shares with friends, the receiver turned on "Hear friends", they are active friends, and the session is the sender's and just started. A poke push SHALL be sent only when the receiver turned on "Hear friends". This SHALL be enforced in the database, and a push SHALL carry only the sender's name and, for a poke, its fixed line.

#### Scenario: Both opted in
- **WHEN** both friends opted in, the sender shares with friends, and the sender starts a session
- **THEN** the friend's phone gets "<name> is working out"

#### Scenario: Not friends anymore
- **WHEN** they unfriended, or either side has it off
- **THEN** no push is sent
