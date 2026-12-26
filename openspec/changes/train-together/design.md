# Design

## What the research says, and what we take from it
| Finding | Used for |
|---|---|
| 774 gym members were paid per visit, either alone or only when they came with a friend. The friend group went about 35% more often, and the partner who trained less before gained the most ([Gershon, Cryder and Milkman, 2025](https://ideas.repec.org/a/inm/ormnsc/v71y2025i1p584-594.html)) | Together days, and asking before the workout instead of only cheering after it |
| 602 adults in a 24-week step game: support added 689 steps a day, collaboration 637 and competition 920. Only competition still had an effect 12 weeks after the game ended ([STEP UP, 2019](https://pubmed.ncbi.nlm.nih.gov/31498375/)) | A shared goal helps while it runs, so it must keep going. We still leave ranking out (D7) |
| Duolingo reports that people with a shared streak are 22% more likely to do their daily lesson ([Duolingo](https://blog.duolingo.com/friend-streak/)). Company data, not a trial | Something that belongs to both people, without the streak |

Read from search summaries, not the full papers. In the gym study the friends went together and were paid; Together days also count apart and pay nothing, so expect a smaller effect. The numbers below (2 to 6 people, one bonus a day, two notifications a day) are product picks, not from a study.

## Decisions
- **D1 A high five is a `reactions` row** with ✋. The hand back is a second row on the same session. The insert policy gets one new case: the owner may answer someone who already cheered that session. Alternative: a new table, which repeats the same access rules.
- **D2 Friends see kinds, not details.** A new function, `friend_moves()`, sits next to `friend_feed()`, so older app versions keep working. It returns "Class" or "Walk", the name and the time. Never the class name (it can be typed by hand), body parts, effort, notes, minutes or how it felt.
- **D3 Ask again before showing more.** People who already share agreed to gym sessions only. Classes and walks stay hidden until they say yes to a one-time question. New sharers see the full list in the switch text.
- **D4 Together days are worked out on the server**, from days with a counted workout, because one phone can't see the other's data. Both must be sharing. At most one bonus per person per day. The day is the Asia/Jakarta day the app already uses.
- **D5 Crew steps are given by the server.** `min(workout days this week, weekly target)` per member, so nobody can carry the crew alone and nobody has to. A Together day adds one step for the crew, at most one a day. The path is twice the sum of the members' weekly targets when it starts, so about two good weeks. Leaving a crew keeps the steps; someone joining later adds theirs without making the path longer.
- **D6 One marker, and names only for today.** The screen says who moved the crew today. Older steps are anonymous, so the path never turns into a count per person. In a crew of two, people can still work out who did what. The join screen says so.
- **D7 No ranking.** Competition did best in the trial above, but it rewards whoever is already ahead, which is wrong for beginners, and the owner ruled out leaderboards.
- **D8 Crews need their own table.** Friendship is between two people, and two of my friends may not know each other. The invite shows who is in the crew before joining. Members see only names and the path; the feed still needs friendship.
- **D9 One path style, not two games.** An earlier draft had the crew uncover a hidden picture. Next to the quest path in `small-wins` that would be a second thing to collect, so the crew gets a path too. A Together day does not add steps to the personal path, which is worked out from the person's own history alone.
- **D10 Offline first.** High fives, questions and answers are saved on the phone and sent later. The path and crew are caches, readable without signal. Creating or joining a crew needs a connection, like friend invites today.
- **D11 Friends sits in a bar at the bottom** (owner's pick, 26 Dec) next to Journey, which holds Home and Food with their tabs at the top. The tabs once moved up because of Netlify's badge in the corner, and the app is no longer on Netlify. Today and a session keep their own bottom bar (Start, rest), so this one steps aside there and on a walk. Home keeps its one friends card, because Home is where people land and the card is one tap. The dot has no number: a count turns friends into a to-do list. The crew path will live on Friends too.

## Guardrails
- Sharing stays off by default and is enforced in the database (rule 1). Turning it off removes the person's items and stops new steps.
- Nothing ever says who hasn't trained, who hasn't answered or how many steps are missing because of someone (rule 3).
- "Next time" is shown as warmly as "I'm in".
- High fives, questions and the crew path never carry pain, weights, body numbers or food. Progress on a profile friends can open is a separate change (PR 75) with its own switches, off by default; a friend's name on the Friends tab links there (`/friends/<user_id>`). A question can be ignored without a trace.
- Treats are things to do together, never food earned by exercise.
- At most two friend notifications a day, both sides opted in, and none that compares: never "Sam trained, you didn't".

## Is it working?
Four weeks after step 1, check whether high fives get answered and whether workout days per week went up. If not, fix or drop step 1 before building step 3.

## Risks
- With only two or three active friends it can go quiet. That is why step 1 is small and step 3 waits for the check above.
- People could log fake walks for steps. The weekly cap limits it, and among friends that is fine.
- A shared goal can still feel like pressure. No deadline, no names on gaps, and leaving is silent.
