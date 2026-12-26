## ADDED Requirements

### Requirement: Friends see the avatar
Wherever the Friends page shows a person's name in a request, the friends list or the feed, it SHALL show their avatar beside it, or the first letter of their name when none is picked. The database SHALL accept only a short avatar id, never a link or free text.

#### Scenario: Friend with an avatar
- **WHEN** A picked the fox and B is A's friend
- **THEN** B sees the fox next to A's name after the next sync

## MODIFIED Requirements

### Requirement: Friends never reach the partner
A friend SHALL only see a person's display name, avatar and what `friend-feed` allows. The friends list, feed and pokes SHALL NOT expose the person's household, partner, or partner data, even while partner sharing is on.

#### Scenario: Partner shares with the household
- **WHEN** A's partner shares with A, and B is A's friend
- **THEN** B can't read any of the partner's rows or learn the partner's name
