# Proposal

## Why
"make side quest login optional. Before logged in everything should be put into local. When user signed up, the data should be transfered into the db. But when logged user already have the data, ask the user wether to choose the saved data or the local data, and gave them preview." (29 Dec 2026)

The first two parts already work: the app opens on onboarding without an account, everything is saved on the phone, and a new account gets the phone's data. The third doesn't. When the account already has data, the phone's profile is dropped and its workouts, food and weight are mixed into the account, without asking.

## What Changes
- Signing in with data on the phone **and** in the account opens a choice before anything is mixed, sent or removed.
- The choice is on `/login`: two cards, **In your account** and **On this phone**. Each shows the avatar and nickname, number of workouts and the last one's date, days with food logged, and the latest body weight.
- **Use account data**: the phone's guest data is removed and the account opens.
- **Use phone data**: the phone's data replaces the account's, on every phone. Friends and sharing switches stay as they are in the account.
- No "keep both": the person asking chose account or phone only (29 Dec 2026).
- **Not now, sign out** leaves both as they are.
- A choice that removes something needs a second tap that says what goes ("Removes 12 workouts from your account").

## When it doesn't ask
- New account: the phone's data moves in, as today.
- Nothing logged on the phone, only setup answers: the account opens, as for someone who went through setup again.
- No answer from the server: the phone keeps working on its own data, and the choice comes once there is signal.

## What stays
- No login wall anywhere. Friends, reminders and AI food estimates still need an account, because they need the server.
- Closing the app at the choice changes nothing. It comes back at the next open, from Home only, so it never interrupts a workout.

## Capabilities
### Modified Capabilities
- `household-login`, `login-screen`

## Impact
- `src/data/account.ts`, `src/data/syncRunner.ts`, `src/data/sync.ts`, `src/features/login/`, and a pure function in `src/domain/sync/` that decides whether to ask.
- No database change. No overlap with the files of `sports-or-gym` other than one line in `src/data/sync.ts`.
