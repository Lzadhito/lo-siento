## MODIFIED Requirements

### Requirement: Workout reminder on planned days
A reminder SHALL be sent only at the person's chosen hour (Asia/Jakarta), only on a weekday they picked for reminders in Settings, and only if they have not started a session that day. The picked days SHALL repeat every week until changed. The copy SHALL never guilt.

#### Scenario: Planned day, not started
- **WHEN** reminders are on, today is a picked day, it is the chosen hour and no session started today
- **THEN** the phone gets "Gym day on your plan"

#### Scenario: Not planned or already started
- **WHEN** today is not picked, or a session already started today
- **THEN** no reminder is sent

#### Scenario: A new week
- **WHEN** the days were picked in an earlier week and not changed since
- **THEN** they still apply
