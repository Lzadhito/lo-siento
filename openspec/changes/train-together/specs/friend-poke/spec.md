## RENAMED Requirements
- FROM: `### Requirement: Poke a friend`
- TO: `### Requirement: Ask a friend to move today`

## MODIFIED Requirements

### Requirement: Ask a friend to move today
A person SHALL ask an active friend "Moving today?" with one of three choices: gym, walk or anything. At most one question per friend per day SHALL be accepted by the server. It SHALL work offline through the outbox and expire at the end of that day.

#### Scenario: Second poke same day
- **WHEN** A asks B twice on the same day
- **THEN** the button shows "Asked today" and the server rejects a second row

## ADDED Requirements

### Requirement: One-tap answers
The receiver SHALL answer with "I'm in", "Later today" or "Next time". The sender SHALL see the answer. Without an answer the sender SHALL see nothing about it. There SHALL be no free text.

#### Scenario: Not today
- **WHEN** B answers "Next time"
- **THEN** A sees "Next time 👋" and no other message

### Requirement: Together day
When two active friends who both share each have a counted workout on the same Asia/Jakarta day, both SHALL get one celebration, at most once per person per day. It SHALL NOT need a question first. A day without one SHALL NOT be mentioned.

#### Scenario: Different places
- **WHEN** A finishes a gym session and B logs a class the same day
- **THEN** both see a Together day

#### Scenario: Sharing off
- **WHEN** B's sharing is off
- **THEN** neither gets a Together day and nothing tells A why
