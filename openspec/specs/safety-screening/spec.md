# safety-screening Specification

## Purpose

Keep a back-fragile beginner safe: ask early, check before and after each session, and stop when something is wrong.

## Requirements

### Requirement: First screening
Before the first session the app SHALL ask about back, knee and leg problems, and show a note that the app gives general guidance and is not medical advice. Onboarding SHALL ask this on its Back and knee check step. Answers SHALL be saved locally, and SHALL have the same effect wherever they were given. The first session SHALL ask the screening only if it has not been answered yet.

#### Scenario: New person
- **WHEN** a person opens their first session without having answered the screening
- **THEN** the screening is shown first and saved once answered

#### Scenario: Answered in onboarding
- **WHEN** a person answered the Back and knee check in onboarding and opens their first session
- **THEN** the session starts with the normal pre-session check, without the screening questions

#### Scenario: Knee problem in onboarding
- **WHEN** the person says they have knee problems on the onboarding check
- **THEN** it counts toward knee mode the same way as when answered before the first session

### Requirement: Danger signs stop the session
If the person reports pain spreading down the legs, numbness or weakness, chest pain, dizziness, or unusual shortness of breath, the app SHALL tell them to stop and see a doctor, and SHALL NOT start or continue the session that day.

#### Scenario: Numbness
- **WHEN** the person selects numbness in the pre-session check
- **THEN** a stop-and-see-a-doctor message is shown and the session cannot be started

### Requirement: Pre-session check
Each session SHALL begin with a quick check for knee pain (0-10, sharp, swollen, unstable), back pain, low energy or poor sleep, and danger signs. Skipping the check SHALL NOT be possible, but it SHALL take one screen.

#### Scenario: Low energy
- **WHEN** the person reports low energy or poor sleep
- **THEN** loads stay the same and each load exercise has one set fewer

### Requirement: Knee mode
Knee pain 1-3 not getting worse SHALL turn on knee mode, using the knee-friendly warm-up and flagged exercises per content. Sharp, swollen, unstable or locked knees, or pain 4+, SHALL stop leg exercises that day and continue upper body and core, with a suggestion to see a doctor. Knee mode SHALL end after 2 sessions without knee pain.

#### Scenario: Sharp pain
- **WHEN** the person reports sharp knee pain
- **THEN** leg exercises are skipped for the day and upper body and core remain

#### Scenario: Recovered
- **WHEN** two sessions in a row have no knee pain
- **THEN** knee mode turns off

### Requirement: Post-session soreness
After finishing, the app SHALL ask how sore the person is. Heavy soreness SHALL remove one set from the next session.

#### Scenario: Heavy soreness
- **WHEN** the person reports heavy soreness
- **THEN** the next session has one set fewer per load exercise and the reason is shown

### Requirement: No judgment
Safety messages SHALL be calm and plain, SHALL NOT use red for a skipped or shortened session, and SHALL NOT present rest as failure.

#### Scenario: Stopped for pain
- **WHEN** a session is stopped for safety
- **THEN** the message says it is a good call and no debt or streak loss appears
