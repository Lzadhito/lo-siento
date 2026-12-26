# Proposal

## Why
Everyone's avatar is the first letter of their name, so the app and the friends list look anonymous. Dito asked for an avatar picker with images we supply (FB-051).

## What Changes
- 14 animal avatars, drawn for the app in the Arcade style. They ship with the app and work offline.
- Profile shows the avatar with a "Change avatar" button. It opens a sheet with the letter and the 14 images; one tap saves.
- The picked avatar replaces the letter at the top right.
- Friends see it next to the name: requests, friends list and feed.

No photo upload, so there is nothing to store, moderate or keep private.

## Capabilities

### Modified Capabilities
- `user-profile`: picking an avatar.
- `app-shell`: the avatar at the top right shows the picked image.
- `friend-accounts`: friends see the avatar along with the name.

## Impact
- Data: one nullable column, `profiles.avatar`, and one more result column on `my_friends()`.
- **Order:** the migration goes on the live database before the app version ships. Without the column, sync stops for anyone who picks an avatar.
- Out of scope: a picker during onboarding, avatars unlocked by achievements.
