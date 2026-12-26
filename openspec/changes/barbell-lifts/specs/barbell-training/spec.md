# Spec Delta

## Purpose
Let a person train with a barbell, with a clear label on the moves that are hard on the back.

## ADDED Requirements

### Requirement: Barbell session
The Today page SHALL offer a Barbell session with, in order: landmine squat to bench, barbell bench press, bar row, the glute slot and half-kneeling landmine press. It SHALL count for the week and SHALL NOT change which of A or B is next.

#### Scenario: Pick Barbell
- **WHEN** the person picks Barbell and starts
- **THEN** the session opens with those five moves, after the usual warm-up and core

#### Scenario: Offline
- **WHEN** the phone has no signal
- **THEN** picking, logging and finishing a Barbell session works

### Requirement: Powerlifting session
The Today page SHALL offer a Powerlifting session with back squat, bench press, deadlift, barbell shoulder press and bar row. On a sore back or resting-legs day it SHALL start as Barbell instead.

#### Scenario: Pick Powerlifting
- **WHEN** the person picks Powerlifting
- **THEN** the session opens with those five lifts

### Requirement: Moves that aren't back-safe are labelled
Every move that isn't back-safe SHALL be pickable by anyone from the first day, and SHALL show a "Not safe for back pain" chip in Swap, on Today and in the session. No recommended session SHALL contain one. They SHALL NOT be offered on a day when the back hurts, or to a person who is pregnant or breastfeeding.

#### Scenario: Swap to the squat
- **WHEN** a person swaps the leg press
- **THEN** the barbell back squat is offered with the chip, and stays in the session once picked

#### Scenario: Back hurts today
- **WHEN** "Back hurts" is tapped in today's quick check
- **THEN** Swap doesn't offer moves that load the back

### Requirement: Smith machine moves
Swap SHALL offer six Smith machine moves: seated shoulder press, bench press, incline press, squat, Romanian deadlift and bent-over row. Their weight SHALL count the plates only, and the screen SHALL say so. The squat, Romanian deadlift and row SHALL carry the "Not safe for back pain" chip.

#### Scenario: Shoulder press on the Smith machine
- **WHEN** a person swaps the shoulder press for the Smith machine shoulder press
- **THEN** it opens with its own start weight and says to count the plates on both sides, not the bar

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
