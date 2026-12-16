# steady-reminders Specification

## Purpose

TBD - created by archiving change fb004-steady-over-hard. Update Purpose after archive.

## Requirements

### Requirement: Steady beats hard
The app SHALL show a short line that puts consistency over intensity on Home's Today card and on the session recap. The line SHALL stay the same for a whole Asia/Jakarta day and change on the next day. Lines SHALL never use judging words (fail, missed, behind, debt) or count days.

#### Scenario: Same line all day
- **WHEN** the person opens Home twice on the same Jakarta day
- **THEN** the same line shows both times

#### Scenario: Recap differs from Home
- **WHEN** the person finishes a session
- **THEN** the recap shows a steady line that is not the one Home shows that day

### Requirement: Load-up reminder
When a session finish raises any exercise's load, the "Next time" box SHALL add a line saying the weight goes up because the person kept showing up, and to keep it comfortable.

#### Scenario: Weight goes up
- **WHEN** a finished session raises a load
- **THEN** the reminder line shows above the list of changes

### Requirement: Level picker reminder
The starting-weights picker SHALL say that starting light and coming back every week matters more than the weight.

#### Scenario: Pick starting weights
- **WHEN** the person sees the starting-weights choice in setup or profile
- **THEN** the reminder shows above the options
