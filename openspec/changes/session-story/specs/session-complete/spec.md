## REMOVED Requirements

### Requirement: Share only when turned on
**Reason**: Posting a story after a workout has to be one tap (FB-096).
**Migration**: none; `share_button` is no longer read.

## ADDED Requirements

### Requirement: Share a session to a story
After a gym session the app SHALL offer "Share to story", a story-sized picture given to the phone's share menu, and SHALL save it as a file where files can't be shared. The picture SHALL NOT show a name, body weight, food or notes. Nothing SHALL be shared without the tap.

#### Scenario: Finish
- **WHEN** a session is finished and the person taps "Share to story"
- **THEN** the share menu gets a 1080x1920 picture with the session, this week's days, minutes, exercises and kg lifted
