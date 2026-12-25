# class-day Specification

## Purpose

Let a person log a class (for example Muay Thai) as a day's workout in a few taps, and credit it in the week without recording sets.

## Requirements

### Requirement: Log a class
The today page SHALL offer "Did a class instead?", opening a sheet to pick class type (Muay Thai, Boxing, Yoga, Pilates, Spin, HIIT, Dance, Other with a short name), duration (30, 45, 60, 90 min or a number from 10 to 240), effort (Easy, Solid, Hard), body parts worked (Legs, Upper body, Core, Full body; preset by class type) and day (today or yesterday). Saving SHALL work offline and store a `class_logs` row.

#### Scenario: Muay Thai tonight
- **WHEN** the person picks Muay Thai, 60 min, Hard, Full body, Today and taps Save with no signal
- **THEN** the class is saved on the phone, Home shows today as done, and it syncs later

#### Scenario: Last type remembered
- **WHEN** the person opens the sheet after logging Muay Thai before
- **THEN** Muay Thai is already selected

### Requirement: A class counts for the week
A logged class SHALL count toward the complete week, the session total and complete-week achievements like a finished gym session. It SHALL NOT count for load or short-session achievements and SHALL NOT change the A/B recommendation.

#### Scenario: Two gym sessions and a class
- **WHEN** a person with a target of 3 finishes two gym sessions and logs one class in the same week
- **THEN** that week is complete

#### Scenario: Rotation unchanged
- **WHEN** the last gym session was A and a class was logged after it
- **THEN** session B is still recommended

### Requirement: Next session considers the class's body parts
When a class in the last 2 days (Jakarta) worked some body parts and no gym session was finished since, the today page SHALL suggest a session that rests them: legs → Upper body focus, upper body → Legs & glutes focus (unless the knee check says stop legs), full body or legs plus upper body → the 30-minute version, core only → no suggestion. The suggestion SHALL NOT be preselected and SHALL NOT change loads, sets, or the A/B rotation, with no judgment wording or red color.

#### Scenario: Legs class yesterday
- **WHEN** the person opens /today the day after a Spin class marked Legs
- **THEN** a line suggests Upper body, Recommended is still selected, and tapping "Use it" selects Upper body

#### Scenario: Full body Muay Thai
- **WHEN** the last class was Muay Thai marked Full body, today
- **THEN** the line suggests the 30-minute version

#### Scenario: Gym since the class
- **WHEN** a gym session was finished after the class
- **THEN** no class suggestion shows

### Requirement: Edit or remove a class
The Home calendar day sheet SHALL list classes on that day with Edit and Delete. Deleting SHALL soft-delete the row and update the week count.

#### Scenario: Wrong day
- **WHEN** the person edits a class from today to yesterday
- **THEN** the calendar mark moves to yesterday

### Requirement: Classes are private by default
Class rows SHALL use the same database access rules as workout sessions: only the owner writes, and a partner reads them only while sharing is on. Classes SHALL NOT appear in the friends feed in this change.

#### Scenario: Sharing off
- **WHEN** sharing is off and the partner's app pulls data
- **THEN** no class rows are returned by the database
