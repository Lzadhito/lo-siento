# Spec Delta

## Purpose

Let a person note which muscles still feel weak and find a session that trains them, without changing the plan for them.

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

### Requirement: Suggest, never switch
While a muscle is marked, Today SHALL name it and offer the matching focus session as one tap. The recommended session SHALL stay selected until the person taps. The offer SHALL be hidden when that focus does not fit today's quick check.

#### Scenario: Suggestion
- **WHEN** Shoulders is marked
- **THEN** Today offers Upper body and keeps Recommended selected

#### Scenario: Hurt hand
- **WHEN** Shoulders is marked and the person taps "Hand or wrist hurts"
- **THEN** the Upper body offer is hidden

### Requirement: Private
Marked muscles SHALL NOT appear in the friends feed, share text or the session recap.

#### Scenario: Friend feed
- **WHEN** a friend sees the finished session
- **THEN** nothing about weak muscles is included
