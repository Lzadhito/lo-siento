# session-plan

## MODIFIED Requirements

### Requirement: Next session alternates A and B
With no package picked, today's session SHALL be the opposite of the person's last finished A or B, or A when there is none. With a package picked, it SHALL be the next session of that package. It SHALL NOT depend on weekdays or on how many sessions were missed. Focus and package sessions SHALL NOT move the A/B rotation.

#### Scenario: First session
- **WHEN** a person with no finished sessions and no package opens the app
- **THEN** session A is offered

#### Scenario: After a finished session
- **WHEN** no package is picked and the last finished A or B was A
- **THEN** session B is offered next, whether it is the next day or two weeks later

#### Scenario: Missed time
- **WHEN** the person has not trained for days
- **THEN** the same next session is shown with no "missed", "overdue" or catch-up wording

#### Scenario: Package picked
- **WHEN** Functional strength is picked and its session 1 was the last one finished
- **THEN** its session 2 is offered
