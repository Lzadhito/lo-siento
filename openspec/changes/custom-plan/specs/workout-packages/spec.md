## ADDED Requirements

### Requirement: Build your own plan
A person SHALL be able to build a plan of 1 to 6 days with 1 to 10 exercises each from the app's exercise list, and change it later.

#### Scenario: Saving a plan follows it
- **WHEN** a person saves a plan with two days
- **THEN** Today shows "My plan", "1 of 2", with day 1's exercises in the chosen order

#### Scenario: Days take turns
- **WHEN** day 1 of My plan is finished
- **THEN** day 2 is recommended, and day 1 again after that

#### Scenario: A move that isn't back-safe
- **WHEN** a person adds such a move
- **THEN** it can be picked and carries the "Not safe for back pain" chip

#### Scenario: Plan changed or shrunk
- **WHEN** a person removes days
- **THEN** past workouts keep their name and logged sets

### Requirement: Find an exercise by typing
The exercise list SHALL have a search box that narrows it by exercise name or muscle.

#### Scenario: Searching
- **WHEN** a person types "chest press"
- **THEN** only the moves matching both words stay, and with no match the list says "Nothing found."
