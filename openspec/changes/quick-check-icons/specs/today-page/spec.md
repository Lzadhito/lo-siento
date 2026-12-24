# Spec Delta

## ADDED Requirements

### Requirement: The quick check is a compact set of icons
The quick check SHALL show each danger sign and body answer as an icon button in rows that wrap. Each button SHALL be one tap, at least 44 px in both directions, and have a text name for screen readers. The card SHALL name the picked answers in words.

#### Scenario: Narrow phone
- **WHEN** the Today page is 360 px wide
- **THEN** all icons fit without sideways scrolling

#### Scenario: Picked answer
- **WHEN** the person taps the knee icon
- **THEN** the card says "Picked: Knee hurts" and the workout changes, with no follow-up question

### Requirement: The icons are explained on request
A "What's this?" text button beside the quick check title SHALL open a sheet listing every icon with its meaning, what each body answer changes today, and that a danger sign stops the session. Opening and closing it SHALL NOT change any answer.

#### Scenario: Open and close the legend
- **WHEN** the person has picked an answer, taps "What's this?" and closes the sheet
- **THEN** every icon was explained and the answer is still picked
