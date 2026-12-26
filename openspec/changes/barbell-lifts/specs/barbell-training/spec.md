# Spec Delta

## Purpose
Let a person train with a barbell, with heavy lifts hidden for those who need to protect their back.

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
The Today page SHALL offer a Powerlifting session with back squat, bench press, deadlift, barbell shoulder press and bar row to people whose heavy lifts are open. On a sore back or resting-legs day it SHALL start as Barbell instead.

#### Scenario: Pick Powerlifting
- **WHEN** heavy lifts are open and the person picks Powerlifting
- **THEN** the session opens with those five lifts

### Requirement: Heavy lifts depend on the person
Back squat, deadlift, Romanian deadlift, barbell shoulder press and bent-over row SHALL be hidden everywhere, Swap included, for a person with back-safe moves on or who is pregnant or breastfeeding. For everyone else they SHALL open 4 weeks after the first finished session, or right away at the level "Going strong".

#### Scenario: Back-safe on
- **WHEN** back-safe moves are on
- **THEN** there is no Powerlifting tab and Swap offers no heavy lift

#### Scenario: New person
- **WHEN** a person at another level finished the first session less than 4 weeks ago
- **THEN** Powerlifting is switched off with a line that says when it opens

### Requirement: Back-safe moves switch
Settings SHALL have a back-safe switch per person. It SHALL start on for a person who picked "Back problems" in the first screening, and SHALL work offline.

#### Scenario: Only for me
- **WHEN** one person turns it on
- **THEN** nobody else's exercises change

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
