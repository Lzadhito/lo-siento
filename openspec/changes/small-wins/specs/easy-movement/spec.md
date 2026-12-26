## ADDED Requirements

### Requirement: Start or log easy movement
Home SHALL offer "Just 5 minutes" for a walk, bike or elliptical, either with a timer or by logging minutes already done (5 to 240, today or yesterday). It SHALL work offline and SHALL NOT ask for effort or body parts.

#### Scenario: Log a walk
- **WHEN** the person picks "Already did it" and 20 minutes with no signal
- **THEN** the walk is saved on the phone and today shows as done

#### Scenario: Five minutes in
- **WHEN** the timer reaches 5 minutes
- **THEN** the screen celebrates and says the walk counts, and the timer keeps running

#### Scenario: Stopping early
- **WHEN** the person stops before 5 minutes
- **THEN** nothing is logged and the message is friendly, with no judging words

### Requirement: Easy movement counts
A walk of 5 minutes or more SHALL count toward the week, the total and achievements like a gym session, at most once per Jakarta day and only when no gym session or class counted that day. It SHALL NOT change loads, sets, the A/B rotation, rest suggestions or food targets.

#### Scenario: Only walks
- **WHEN** a person with a target of 2 walks on two days of one week
- **THEN** the week is complete and "First full week" unlocks

#### Scenario: Walk after a gym session
- **WHEN** the person finishes a gym session and logs a walk the same day
- **THEN** the week goes up by one

#### Scenario: Legs next day
- **WHEN** the person walked yesterday
- **THEN** the app does not suggest resting the legs

### Requirement: A session with only cardio
When a gym session is finished with no weighted exercise logged, the app SHALL offer to save the cardio as a walk with its minutes.

#### Scenario: Treadmill only
- **WHEN** the person opens a session, only walks and taps Finish
- **THEN** they can save the walk in one step and it counts

### Requirement: How it felt
After a walk the app SHALL ask once, optionally, how it felt (Good, OK, Tough), and after "Tough" SHALL suggest a slower or shorter next one.

#### Scenario: Skip
- **WHEN** the person closes it without answering
- **THEN** the walk still counts
