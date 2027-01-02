## REMOVED Requirements

### Requirement: Optional week plan
**Reason**: Home no longer has fixed days (FB-100).
**Migration**: Days for reminders are picked in Settings.

### Requirement: Looks forward only
**Reason**: There is no plan card any more.
**Migration**: Covered by "Days this week".

## ADDED Requirements

### Requirement: Days this week
Home SHALL show how many days of this week (Monday to Sunday, Asia/Jakarta) have a counted workout, out of the weekly goal, and SHALL work offline. It SHALL NOT show or set weekdays, and SHALL never say anything about days that went by.

#### Scenario: Two workouts on one day
- **WHEN** the goal is 3 and the person finishes two workouts on Tuesday and none other this week
- **THEN** the card says "1 of 3 days this week"

#### Scenario: Goal reached
- **WHEN** the days done reach the goal
- **THEN** the card says "Week done. Anything more is a bonus."
