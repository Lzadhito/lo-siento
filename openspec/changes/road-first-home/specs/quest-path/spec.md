# quest-path Delta

## ADDED Requirements

### Requirement: Home opens on the road
Home SHALL show the road to the castle at the top, edge to edge, with the person's avatar on their step. Right under it one card SHALL hold this week's count, the step on the path, what comes next and the start button. On a 390 x 844 screen the start button SHALL be visible without scrolling when no energy check or reached reward shows. It SHALL work offline.

#### Scenario: First day
- **WHEN** a person finishes onboarding and has no workout yet
- **THEN** Home shows the avatar at the start of the road, "First crown: 1 workout" and "Start your first session" on the first screen

#### Scenario: On the way
- **WHEN** the person is on step 7 with no treat of their own ahead
- **THEN** the card says "Step 7 of 12" and "2 more to the next stop", with a link to pick a treat

#### Scenario: Own treat ahead
- **WHEN** the person set "New socks" for step 3 and is on step 1
- **THEN** the card says "2 more to: New socks"
