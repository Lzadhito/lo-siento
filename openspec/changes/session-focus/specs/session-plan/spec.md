# Spec Delta

## MODIFIED Requirements

### Requirement: Next session alternates A and B
Today's recommended session SHALL be the opposite of the person's last finished A or B session, or A when there is none. Finished focus sessions SHALL NOT change which of A or B is next. It SHALL NOT depend on weekdays or on how many sessions were missed.

#### Scenario: First session
- **WHEN** a person with no finished sessions opens the app
- **THEN** session A is offered

#### Scenario: After a finished session
- **WHEN** the last finished session was A
- **THEN** session B is offered next, whether it is the next day or two weeks later

#### Scenario: After a focus session
- **WHEN** the last finished A or B session was A, and a Legs & glutes session was finished after it
- **THEN** session B is still the recommendation

#### Scenario: Missed time
- **WHEN** the person has not trained for days
- **THEN** the same next session is shown with no "missed", "overdue" or catch-up wording
