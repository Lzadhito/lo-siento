# walk-workout Specification

## Purpose

TBD - created by archiving change small-wins. Update Purpose after archive.

## Requirements

### Requirement: Walk workout
Today SHALL offer Walk, Bike and Elliptical in its activity picker, at the person's level: 15, 20, 25 or 30 minutes with 5 easy minutes at each end and a brisk part between. It SHALL run as a timer or be logged afterwards (10 to 240 minutes, today or yesterday), and SHALL work offline. Home SHALL NOT have its own walk button.

#### Scenario: First walk
- **WHEN** a new person picks Walk and starts
- **THEN** the timer shows Warm up 5, Brisk 5, Cool down 5

#### Scenario: Pick with pictures
- **WHEN** the person taps Bike in the picker
- **THEN** the picture, the timer and a log made from that page are for Bike

#### Scenario: Log it later
- **WHEN** the person logs 20 minutes with no signal
- **THEN** the walk is saved on the phone and today shows as done

#### Scenario: A forgotten timer
- **WHEN** a walk timer is still running from yesterday
- **THEN** the start button on Home leads to it, and it can be saved or left with two taps

### Requirement: Levels follow real walks
Three walks of at least the level's minutes and not marked Tough SHALL open the next level, which becomes the suggested length. The person MAY pick any length. A level SHALL never go down. After a walk marked Tough, or more than 2 weeks off, the app SHALL suggest one level easier.

#### Scenario: Third good walk
- **WHEN** the person finishes a third 15-minute walk marked Good
- **THEN** level 2 opens with 20 minutes

#### Scenario: Hard walk
- **WHEN** a level 3 walk is marked Tough
- **THEN** the next suggestion is 20 minutes and the level stays 3

### Requirement: Walking counts
At least 15 minutes of walking, bike or elliptical in one Jakarta day SHALL count toward the week, the total and achievements like a gym session, at every level, once per day and only when no gym session or class counted that day. It SHALL NOT change loads, sets, the A/B rotation, rest suggestions or food targets.

#### Scenario: Only walks
- **WHEN** a person with a target of 2 walks 15 minutes on two days of one week
- **THEN** the week is complete and "First full week" unlocks

#### Scenario: Two short walks
- **WHEN** the person logs 10 minutes in the morning and 10 in the evening
- **THEN** the day counts as one workout

#### Scenario: Under 15 minutes
- **WHEN** the person logs 10 minutes
- **THEN** it is saved and the app says 5 more minutes today make it a workout, with no judging words

#### Scenario: Walk after a gym session
- **WHEN** the person finishes a gym session and logs a walk the same day
- **THEN** the week goes up by one

### Requirement: A session with only cardio
At the end of a gym session with no weighted set logged, the app SHALL offer to save the cardio as a walk with its minutes.

#### Scenario: Treadmill only
- **WHEN** the person opens a session, only walks 20 minutes
- **THEN** they can save the walk in one step and it counts

### Requirement: Strength as the next quest
Once level 4 has three good walks and there was no gym session for a week, Home SHALL offer the 30-minute strength session as optional.

#### Scenario: Not now
- **WHEN** the person says no
- **THEN** walks keep counting and the offer stays quiet for 4 weeks
