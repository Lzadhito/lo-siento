# Spec Delta

## Purpose

Let a person say, right after a workout, what was too easy and what to train next.

## ADDED Requirements

### Requirement: Two optional questions after finishing
After a session is finished, the done screen SHALL ask which exercises felt too easy and which body part to train next. Both SHALL be optional, answered with taps, and saved without a save button. They SHALL work offline.

#### Scenario: Skip
- **WHEN** the person goes home without answering
- **THEN** the session is saved and the next workout is planned as usual

#### Scenario: Take it back
- **WHEN** the person taps a marked answer again
- **THEN** it is removed, along with what it changed

#### Scenario: Pain
- **WHEN** an exercise was stopped for pain in this session, or its weight is going down
- **THEN** it is not listed as a choice

### Requirement: Private
The answers SHALL NOT appear in the friends feed, share text or the session recap.

#### Scenario: Friend feed
- **WHEN** a friend sees the finished session
- **THEN** nothing about the answers is included
