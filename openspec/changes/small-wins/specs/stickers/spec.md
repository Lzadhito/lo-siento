## ADDED Requirements

### Requirement: A sticker for each workout day
Each Jakarta day with a counted gym session, class or walk SHALL give one surprise sticker, shown in the reward moment and kept in an album on the Achievements screen. There SHALL be no empty draw and no rarity. After all 24, the same stickers SHALL turn gold one by one.

#### Scenario: Third workout
- **WHEN** the person finishes their third workout
- **THEN** a sticker they don't have yet shows

#### Scenario: History before this feature
- **WHEN** a person with 6 past workout days opens the app after the update
- **THEN** the album holds 6 stickers and no celebration floods in

### Requirement: Bonus for coming back
The first workout after 5 or more days without one SHALL give one extra sticker with a welcome. The text SHALL NOT mention the days away.

#### Scenario: Back after a week
- **WHEN** the last workout was 7 days ago and the person walks today
- **THEN** two stickers show with "Good to see you"

### Requirement: Nothing is taken away
Days without a workout SHALL never remove or lock a sticker, and no screen SHALL show a streak in days.

#### Scenario: A quiet month
- **WHEN** the person doesn't work out for a month
- **THEN** the album is unchanged
