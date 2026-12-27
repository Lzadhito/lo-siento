## ADDED Requirements

### Requirement: Help without fixed days
In a week without planned days, Home SHALL name the next good day to train, with one rest day after the last workout. Once a weekday was used in at least 2 different weeks of the last 28 days, and one of those days is still ahead this week, Home SHALL offer those days, at most the weekly goal, as this week's plan with one tap. It SHALL NOT say anything about days that went by.

#### Scenario: Trained today
- **WHEN** there is no plan and the last workout was today
- **THEN** Home names the day after tomorrow

#### Scenario: Own days
- **WHEN** there is no plan and the person trained on Tuesday and Friday in each of the last two weeks
- **THEN** Home offers Tuesday and Friday, and one tap makes them this week's plan

### Requirement: Plan in the calendar card
On Home the week plan SHALL sit in the same card as the calendar that marks its days.

#### Scenario: Open Home
- **WHEN** the person opens Home
- **THEN** the calendar card holds the week plan, and there is no separate plan card
