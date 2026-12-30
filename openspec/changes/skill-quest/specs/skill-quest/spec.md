## ADDED Requirements

### Requirement: Pick a skill
A person SHALL be able to pick a skill quest. No quest SHALL be picked for them.

#### Scenario: Start
- **WHEN** a person picks "Carry my child upstairs"
- **THEN** it starts at 0 of 12 steps

### Requirement: Steps and tests
Each counted workout since the start SHALL move the quest one step, as on the road. A test SHALL open at steps 4, 8 and 12, and the quest SHALL unlock only when all three are passed.

#### Scenario: Not today
- **WHEN** a person taps "Next time" on a test
- **THEN** nothing changes and the test stays open

### Requirement: Safety
A test SHALL NOT be offered while pregnant or breastfeeding, or on a day whose session check named back, knee or hand.

#### Scenario: Sore back
- **WHEN** today's check had "Back hurts"
- **THEN** the test waits

### Requirement: Use the skill
An unlocked skill SHALL count the days the person says they used it, once per day.

### Requirement: Private
The quest, its tests and the days used SHALL be readable only by the owner. Friends SHALL see an unlocked skill only while progress is shared.

#### Scenario: Another account
- **WHEN** another signed-in person reads skill quests
- **THEN** they get nothing of this person's
