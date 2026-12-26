# Spec Delta

## Purpose
Let a person train with a barbell using only back-friendly moves.

## ADDED Requirements

### Requirement: Barbell session
The Today page SHALL offer a Barbell session with, in order: landmine squat to bench, barbell bench press, bar row, the glute slot and half-kneeling landmine press. It SHALL count for the week and SHALL NOT change which of A or B is next.

#### Scenario: Pick Barbell
- **WHEN** the person picks Barbell and starts
- **THEN** the session opens with those five moves, after the usual warm-up and core

#### Scenario: Offline
- **WHEN** the phone has no signal
- **THEN** picking, logging and finishing a Barbell session works

### Requirement: Back-friendly barbell moves only
The catalog SHALL NOT contain a deadlift, back squat, Romanian deadlift, good morning or standing bent-over row.

#### Scenario: Content check
- **WHEN** one of those moves is added to the content
- **THEN** the content checks fail

### Requirement: Bench press safety cue
The barbell bench press SHALL show, as its first technique point, to use the rack's safety pins or a spotter.

#### Scenario: Open the bench press
- **WHEN** the person opens the barbell bench press
- **THEN** the safety point is the first one listed

### Requirement: Barbell on sore days
The quick check SHALL apply to barbell moves. A sore back SHALL remove the landmine squat, bar row, landmine press and hip thrust, using a supported stand-in where one exists. A hurt hand SHALL turn a Barbell pick into Legs & glutes. A knee that rests the legs SHALL skip the landmine squat.

#### Scenario: Back hurts
- **WHEN** the back hurts and the person picks Barbell
- **THEN** the session has the bench squat, bench press, chest-supported row and glute bridge

#### Scenario: Hand hurts
- **WHEN** a hand hurts and the person picks Barbell
- **THEN** a Legs & glutes session starts instead
