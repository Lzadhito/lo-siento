# session-plan Specification

## Purpose

Show the right session when the app opens: what to do, in what order, how many sets, and why, with no schedule pressure.

## Requirements

### Requirement: Next session alternates A and B
Today's session SHALL be the opposite of the person's last finished session, or A when there is none. It SHALL NOT depend on weekdays or on how many sessions were missed.

#### Scenario: First session
- **WHEN** a person with no finished sessions opens the app
- **THEN** session A is offered

#### Scenario: After a finished session
- **WHEN** the last finished session was A
- **THEN** session B is offered next, whether it is the next day or two weeks later

#### Scenario: Missed time
- **WHEN** the person has not trained for days
- **THEN** the same next session is shown with no "missed", "overdue" or catch-up wording

### Requirement: Session order and content
A session SHALL start with the warm-up. After it, the person SHALL be able to do core (three exercises), the five load exercises and cardio in any order, switching section at any time. Each load exercise SHALL show its target reps or time, the sets for today, the person's current load, and its "why this exercise" line. All content SHALL come from `src/content/`.

#### Scenario: Open a session
- **WHEN** the person opens today's session
- **THEN** the warm-up comes first, and the sections follow in program order as a suggestion, each load exercise with target, load and why

#### Scenario: Jump to any section
- **WHEN** the person taps a section in the section bar, even halfway through another exercise
- **THEN** that section opens, sets already logged stay, and the unfinished one can be finished later

#### Scenario: Next goes to what's left
- **WHEN** the person finishes a section and taps next
- **THEN** the first section not done yet opens, in program order, and Finish opens once all are done

#### Scenario: Short session keeps its three
- **WHEN** the person does a ±30-minute session in another order
- **THEN** the same first three program exercises are in it, only their order changes

### Requirement: Sets by week
Load exercises SHALL have 2 sets in the person's first week of training and 3 sets from the second week, with the week counted Monday to Sunday in Asia/Jakarta.

#### Scenario: Week one
- **WHEN** the person starts a session in the same week as their first finished session or earlier
- **THEN** each load exercise shows 2 sets

#### Scenario: Later weeks
- **WHEN** the person starts a session in a later week
- **THEN** each load exercise shows 3 sets, unless a safety rule removes one

### Requirement: Warm-up is a choice
The warm-up SHALL show the recommended option first and the other valid options. The stair climber SHALL be hidden while knee mode is on, and the rowing machine SHALL be hidden for everyone. While knee mode is on, the recumbent bike SHALL be shown first.

#### Scenario: Normal
- **WHEN** knee mode is off
- **THEN** the easy bike is recommended and the options exclude rowing

#### Scenario: Knee mode
- **WHEN** knee mode is on
- **THEN** the stair climber is not shown

### Requirement: Bridge to hip thrust
The glute slot SHALL start with the glute bridge. When all sets reach the top of the rep range with at least 2 reps in reserve, the app SHALL offer the hip thrust as the next step, and the person decides.

#### Scenario: Ready
- **WHEN** a bridge session meets the condition
- **THEN** the next session offers the hip thrust with the bridge still available

### Requirement: Works offline
Opening and doing a session SHALL work with no signal, reading only from the local store.

#### Scenario: Airplane mode
- **WHEN** the phone has no signal
- **THEN** the full session can be opened, done and saved

### Requirement: Plan reflects swaps
Today's plan SHALL replace an exercise with today's swap or a permanent swap, and SHALL tag an item whose machine is `not_found_yet` with "Try finding it again".

#### Scenario: Permanent swap
- **WHEN** the leg press has a permanent swap to the goblet squat
- **THEN** every Session A shows the goblet squat in that slot
