# session-plan Specification

## ADDED Requirements

### Requirement: Plan reflects swaps
Today's plan SHALL replace an exercise with today's swap or a permanent swap, and SHALL tag an item whose machine is `not_found_yet` with "Try finding it again".

#### Scenario: Permanent swap
- **WHEN** the leg press has a permanent swap to the goblet squat
- **THEN** every Session A shows the goblet squat in that slot
