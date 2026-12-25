# weekly-target Specification

## Purpose

Count sessions per week on any days, with a short version and no judgment after a low week.

## Requirements

### Requirement: Any days, counted per week
Sessions SHALL count toward the week (Monday-Sunday, Asia/Jakarta) on whatever day they happen. Logged classes SHALL count the same as sessions. A week is complete when counted sessions and classes reach the profile's target; short sessions count.

#### Scenario: Three sessions
- **WHEN** a person with a target of 3 finishes sessions on Tuesday, Wednesday and Sunday
- **THEN** that week is complete

#### Scenario: A class in the week
- **WHEN** a person with a target of 3 finishes sessions on Tuesday and Thursday and logs a Muay Thai class on Saturday
- **THEN** that week is complete

### Requirement: Short version
Home SHALL offer a ±30-minute version: 3-minute warm-up, core, the first 3 weighted exercises, no cardio. It SHALL be saved with variant `short`.

#### Scenario: Start short
- **WHEN** the person taps the 30-minute version
- **THEN** the session has 3 weighted exercises and no cardio step

### Requirement: After a week below target
When last week ended below the target and there is earlier history, Home SHALL offer the short version first, with no "missed" wording.

#### Scenario: New week
- **WHEN** last week had 1 of 3 sessions
- **THEN** Home leads with the 30-minute version and a fresh-start line
