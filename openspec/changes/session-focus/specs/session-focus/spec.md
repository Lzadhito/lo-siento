# Spec Delta

## Purpose
Let a person pick today's session before starting: the recommended A or B, or a ready-made focus session built only from approved exercises.

## ADDED Requirements

### Requirement: Pick today's session
The today page SHALL open on the recommended session. The Packages sheet SHALL hold every other choice: the packages, and the focus sessions as photo cards under "Just today". A focus session SHALL apply to this session only and SHALL NOT change the picked package. One that does not fit the quick check SHALL be switched off. The brief SHALL update to the chosen session's exercises before the person starts.

#### Scenario: Default
- **WHEN** the person opens /today and taps Start session without choosing
- **THEN** the recommended A or B session starts, as before

#### Scenario: Pick a focus
- **WHEN** the person taps Legs & glutes and starts
- **THEN** the session opens with the Legs & glutes exercises, and the brief showed that list first

### Requirement: Focus sessions use approved exercises only
Every focus session SHALL be a fixed list from `src/content/` made only of exercises listed in `docs/CONTENT.md`, and SHALL keep the warm-up first, the McGill Big 3 core section and the same sets, progression, swap and short-version rules as A and B.

#### Scenario: Content check
- **WHEN** the content tests run
- **THEN** every exercise id in every focus session exists in the catalog and is back-friendly

#### Scenario: Load carries over
- **WHEN** the person does chest press in a Chest session after doing it in session A
- **THEN** it starts at their saved chest press load, not a new starting load

### Requirement: Focus respects knee safety
The knee is answered on the same page as the pick, so when the knee check says to stop leg training today, a Legs & glutes pick SHALL start as Upper body instead, with the usual knee rest note. Leg moves in other focus sessions SHALL be skipped as they are in A and B.

#### Scenario: Knee says stop legs
- **WHEN** the person picks Legs & glutes and the knee answer is stop legs
- **THEN** an Upper body session starts, the knee rest note shows, and nothing uses judgment wording

### Requirement: Focus is saved with the session
A started session SHALL store its focus (or none for A/B), so resuming opens the same list and history, recap and sync show its name.

#### Scenario: Resume
- **WHEN** the person leaves a Core session open and comes back
- **THEN** the Core session resumes with its logged sets

#### Scenario: Offline
- **WHEN** the phone has no signal
- **THEN** picking, starting and finishing a focus session works from the local store
