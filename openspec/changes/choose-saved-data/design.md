# Design

## Context
Guest data lives in the Dexie database `lo-siento`, an account's in `lo-siento:<user id>`. `adoptAccount()` moves the first into the second as soon as Google answers, then `pullProfile()` drops the guest profile if the server has one. By then the two can't be told apart, so the question has to come before `adoptAccount()`.

## Decisions
**D1. Ask the server first.** On sign-in with a guest database, read the account's own rows and leave both databases alone. No profile on the server: move, as today. Profile on the server and nothing logged here: open the account. Both: show the choice. A failed read changes nothing and is tried again on open, on return and when back online.

**D2. "Logged" means a workout, class, walk, food, weight or check-in.** Setup answers and the week plan alone don't count, or everyone who tapped through onboarding on a new phone would get the question.

**D3. "Use phone data" replaces by soft delete.** The account's personal rows are marked deleted through the outbox and the phone's rows are added, so other phones follow and an interrupted send picks up again. The marking and the copy are one step on the phone before the first send. The server allows one profile per account, so the account's profile row keeps its id, household and sharing switches and takes the phone's name, avatar and body details. Sharing switches are never widened by this choice.

**D4. Outbox.** "Use account data" drops the guest outbox with the guest database. Nothing from it is ever sent.

**D5. The guest database is deleted last**, after the account's database holds the result.

## Risks
- "Use phone data" can remove a long history. The preview, the second tap and soft delete limit that; there is no undo button in the app.
- Two phones choosing at the same time: the latest change wins per row, as everywhere else.
