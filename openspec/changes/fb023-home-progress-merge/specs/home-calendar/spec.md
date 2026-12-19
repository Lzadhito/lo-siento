# home-calendar Delta

## ADDED Requirements

### Requirement: Calendar is the main widget on Home
Home SHALL show a month calendar (daisyUI calendar) above everything else except the low-energy card, with a "Start today's session" button right below it. Weeks SHALL start on Monday (Asia/Jakarta days). A day with a finished session SHALL be marked done. A day in this week's plan, from today on, SHALL be marked planned. A day that went by without a session SHALL have no mark and no wording about it. Tapping a day SHALL show one short line about that day. It SHALL work offline.

#### Scenario: Session finished today
- **WHEN** the person finished a session today and opens Home
- **THEN** today is marked done and the line under the calendar says "Session done ✓"

#### Scenario: Planned day went by
- **WHEN** a planned day passes with no session
- **THEN** that day has no mark at all

#### Scenario: Start button
- **WHEN** there is no unfinished session and the person taps "Start today's session"
- **THEN** the today's session brief opens on its own page, with a "Start session" button that opens the session

#### Scenario: Resume
- **WHEN** a session was started and not finished
- **THEN** the button below the calendar reads "Resume session" and opens the session directly

### Requirement: Today's brief on its own page
The brief of today's session (session letter, sets, a steady line, the exercises and why each one is there) SHALL be on its own page at `/today`, not on Home. The page SHALL also hold the optional week plan card at the top and the Everyday strength card (the quick check) between it and the brief; neither SHALL show on Home. Without a level picked, the page SHALL ask the person to pick one first.

#### Scenario: Open the brief
- **WHEN** the person opens `/today`
- **THEN** they see today's session and a "Start session" button

#### Scenario: Plan and Everyday strength
- **WHEN** the person opens `/today`
- **THEN** the week plan card is at the top, Everyday strength is above the brief, and Home shows neither

### Requirement: One fixed Start session button
Today's session page SHALL have one Start session button, fixed at the bottom above the navigation. It SHALL save the quick-check answers when all four are answered and then open the session. The quick check SHALL NOT have its own save button.

#### Scenario: One button starts and saves
- **WHEN** the person answers all four quick-check questions and taps Start session
- **THEN** the answers are saved and the session opens

#### Scenario: Skipping the quick check
- **WHEN** the person taps Start session with fewer than four answers
- **THEN** the session opens and no partial answers are saved
