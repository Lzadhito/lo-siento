# Design

- **D1 One card per workout.** A level that went up changes the headline of that workout's card instead of adding a card, so one workout is one high five.
- **D2 The phone works out level ups, the server only passes them on.** Levels need the exercise content, which is not in the database. `finishSession` stores them on the session (`level_ups`); `friend_level_ups()` returns them only while `share_with_friends` and `share_progress` are both on, because a level comes from the weights. The reader's phone maps group ids to names and drops anything it doesn't know, so no free text travels.
- **D3 Quiet is decided on the server.** `friend_quiet()` returns the last visible active day, 4 to 30 days ago. Nobody with less or more, and nobody without any workout. If a class or walk the person keeps private is newer than what friends can see, they aren't returned at all: a number would be wrong, and leaving it out gives nothing away.
- **D4 A switch, `share_quiet`, on by default**, shown under "Friends can see my sessions". It adds one thing to what friends could already work out from the feed.
- **D5 A poke is a `pokes` row** with the kind `poke`. It shares the one a day limit with "Moving today?". After a poke the card stays away for 3 days, so nobody is poked every day by the same friend. At most 3 quiet friends show, placed after the first card.
- **D6 No card about two friends training together.** It would tell me that two of my friends are friends with each other, which they never agreed to. The card is only for days that include me.
- **D7 The numbers** (4 and 30 days, 3 cards, 3 days between pokes) are product picks, not from a study.
