## REMOVED Requirements

### Requirement: Share only when turned on
**Reason**: Posting a story after a workout has to be one tap (FB-096).
**Migration**: none; `share_button` is no longer read.

## ADDED Requirements

### Requirement: Share a session to a story
After a gym session the app SHALL offer "Share to story", a 1080x1920 picture given to the phone's share menu, and SHALL save it as a file where files can't be shared. The picture SHALL NOT show a name, body weight, food or notes. Nothing SHALL be shared without the tap.

The picture SHALL show the avatar with its crown, the days trained last week and this week, minutes, moves, sets and sidequest.lzadhito.com.

#### Scenario: A day with wins
- **WHEN** the session has a new best weight, a muscle that got stronger (shown as kg, never a level number) or a new training badge
- **THEN** the picture is titled "What got better" with up to three medals, and the day streak

#### Scenario: A day with nothing new
- **WHEN** the session has none of these
- **THEN** the picture is titled "Still showing up" with the day streak big
