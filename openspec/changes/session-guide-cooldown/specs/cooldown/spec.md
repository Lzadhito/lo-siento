# Spec Delta

## Purpose

Offer a short, gentle end to a session that is always optional and never adds pressure.

## ADDED Requirements

### Requirement: Optional cooldown
A full session SHALL offer a cooldown of about 5 minutes after cardio: an easy walk, then the approved gentle stretches from `docs/CONTENT.md`. It SHALL be labelled optional and SHALL NOT count toward the sections done, the session being complete, the week, or any achievement.

#### Scenario: Skipped
- **WHEN** the person finishes without opening the cooldown
- **THEN** the session shows as fully done and nothing mentions the cooldown

#### Scenario: Next skips it
- **WHEN** every counted section is done and the person taps next
- **THEN** the page goes to Finish

#### Scenario: Short session
- **WHEN** the session is the ±30-minute version
- **THEN** no cooldown is shown

### Requirement: Shown, not explained
The cooldown SHALL be a carousel with one photo per move and at most one short line of text under it.

#### Scenario: Swiping
- **WHEN** the person swipes or taps a move's tab
- **THEN** that move's photo and its one line are in view

### Requirement: Gentle on sore days
When the quick check reports a sore back, knee or hand, the cooldown SHALL be the easy walk only.

#### Scenario: Back hurts
- **WHEN** the person tapped "Back hurts"
- **THEN** no stretches are shown

### Requirement: No recovery claims
The cooldown SHALL be described as a way to wind down and SHALL NOT claim that it prevents soreness or speeds recovery.

#### Scenario: Card text
- **WHEN** the cooldown card is shown
- **THEN** its text promises no effect on soreness or recovery
