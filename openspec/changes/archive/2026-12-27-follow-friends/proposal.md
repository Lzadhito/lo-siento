# Proposal

## Why
FB-057: the Friends page held up to nine cards, and the only way to add someone was to know their Google email. Dito wants people to be findable, with follow, unfollow, accept and reject, and session sharing in the profile settings, on by default.

## What Changes
- Friends has two tabs. Activity: questions, high fives and what friends did. People: search by name, follow requests, your friends.
- Any signed-in person can find anyone by name. They get the name and the avatar, nothing else.
- Follow sends a request. Accepting makes both friends. Rejecting is silent. Unfollow ends it for both and sits on the friend's profile.
- Invites by email are gone.
- All sharing switches are in one card, "What friends see", in Profile, My details. They leave Friends and Settings.
- New profiles start with sessions, walks and classes shown to friends they accepted. Existing profiles keep their setting and see a one-line note with a link.

## Decisions (Dito, 27 Dec)
- "Public" means accepted followers, not everyone.
- People who have sharing off stay off.

## Capabilities
### Modified Capabilities
- `friend-accounts`: follow by name replaces invite by email; the sharing default.

## Impact
- Migration `20270113000000_follow.sql`: `find_people`, `follow_user`, a kept `declined` status, sent requests in `my_friends`, no direct read of `friendships`, `invite_friend` closed (it would tie an email to a name).
- Progress and body weight keep their own switches, off by default.
- Out of scope: one-way following, blocking, notifications for a follow request.
