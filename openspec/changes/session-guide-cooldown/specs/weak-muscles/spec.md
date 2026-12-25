# Spec Delta

## Purpose

Let a person note which muscles still feel weak and have the workout give them more work.

## ADDED Requirements

### Requirement: Mark weak muscles
The finish screen SHALL offer optional chips for the muscles trained in that session. Muscles marked before SHALL start selected so they can be cleared. Finishing SHALL NOT require touching them.

#### Scenario: Mark
- **WHEN** the person taps "Shoulders" and finishes
- **THEN** Shoulders is remembered as feeling weak

#### Scenario: Clear
- **WHEN** Shoulders was marked, is trained again, and the person taps it off
- **THEN** Shoulders is no longer remembered

#### Scenario: Not trained today
- **WHEN** a marked muscle was not trained in this session
- **THEN** its mark stays as it was

### Requirement: Weak muscles get more work
While a muscle is marked, its exercises SHALL get one set on top of the plan, and Today SHALL say so. The extra set SHALL NOT stack from session to session. No tap is needed.

#### Scenario: In today's session
- **WHEN** Chest is marked and today's session has a chest exercise
- **THEN** that exercise has one more set than the others

#### Scenario: Not in today's session
- **WHEN** Chest is marked and the recommended session has no chest exercise
- **THEN** one chest exercise is added to it

#### Scenario: Unmarked
- **WHEN** the person unmarks the muscle
- **THEN** the set count goes back to the plan

### Requirement: Safety before extra work
Nothing extra SHALL be added on a low-energy, very sore, sore-back or short day, and nothing for the legs while the knee hurts.

#### Scenario: Sore back
- **WHEN** a muscle is marked and the person taps "Back hurts"
- **THEN** the session has no extra set or exercise

### Requirement: Private
Marked muscles SHALL NOT appear in the friends feed, share text or the session recap.

#### Scenario: Friend feed
- **WHEN** a friend sees the finished session
- **THEN** nothing about weak muscles is included
