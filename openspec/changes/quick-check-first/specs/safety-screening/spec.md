# Spec Delta

## MODIFIED Requirements

### Requirement: Danger signs stop the session
If the person reports pain spreading down the legs, numbness or weakness, chest pain, dizziness, or unusual shortness of breath, the app SHALL tell them to stop and see a doctor, and SHALL NOT start or continue the session while the sign is selected.

#### Scenario: Numbness
- **WHEN** the person selects numbness in the pre-session check
- **THEN** a stop-and-see-a-doctor message takes the workout's place and the session cannot be started

### Requirement: Pre-session check
Each session SHALL begin with a quick check for knee pain, back pain, hand or wrist pain, low energy or poor sleep, and danger signs. Each SHALL be a single tap with no follow-up questions. The check SHALL be shown before every new session, on the same page as the workout.

#### Scenario: Low energy
- **WHEN** the person reports low energy or poor sleep
- **THEN** loads stay the same and each load exercise has one set fewer

#### Scenario: Knee hurts
- **WHEN** the person taps "Knee hurts"
- **THEN** leg exercises are skipped for the day, without asking how bad it is
