# friend-poke Specification

## Purpose

Let friends invite each other to train with a friendly nudge that never guilts.

## Requirements

### Requirement: Poke a friend
A person SHALL poke an active friend from the Friends page, picking one line from a fixed list of inviting lines. At most one poke per friend per day SHALL be accepted by the server. It SHALL work offline through the outbox.

#### Scenario: Second poke same day
- **WHEN** A pokes B twice on the same day
- **THEN** the second poke button shows "Poked today" and the server rejects a second row

### Requirement: Inviting tone only
Poke lines SHALL NOT mention time away, missed sessions, body, or words such as "lazy", "skip", "missing", "excuse", "failed". Pokes SHALL NOT include free text.

#### Scenario: Copy guard
- **WHEN** the copy tests run
- **THEN** every poke line passes the banned-word check

### Requirement: Receiving a poke
The friend SHALL see received pokes on their Friends page (last 7 days) and, only if they turned on "Friends' starts and pokes", a push. Pokes SHALL be readable only by sender and receiver.

#### Scenario: Push off
- **WHEN** B has "Friends' starts and pokes" off and A pokes B
- **THEN** B gets no push but sees the poke next time they open Friends
