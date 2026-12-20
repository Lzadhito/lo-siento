# Proposal

## Why

The app now has a public pitch page for strangers, with open sign-up. Its "Get started" button leads into onboarding. Today a new person gets one long form ("Who is using this phone?") with no context, meets the back/knee screening for the first time on the gym floor, and has to find week days, reminders and sign-in on their own. Strangers don't know what A/B sessions, levels or "steady beats hard" mean, so the first minute has to explain and set up everything.

Dito's choices (19 Dec): onboarding asks everything up front, one question per screen; strangers can use the app as guests and sign up later; each person has their own home, and social features are a friends circle, so onboarding has no partner step.

## What Changes

- New step-by-step onboarding at `/setup`, one question per screen with a progress bar and Back:
  1. Welcome (one-line promise, "Let's set you up", small "Have an account? Sign in" link)
  2. Name
  3. Sex (pregnant/breastfeeding toggle if female)
  4. Birth year
  5. Height and weight ("used for your calorie target")
  6. Back, knee and leg check, with the not-medical-advice note
  7. Your week: tap day chips; the count sets sessions per week and the days seed this week's plan
  8. Level, with the recommended one preselected
  9. Reminders (optional, Skip)
  10. Done, then Home with a "First session" card
- Answers are saved on the phone after each step; closing the app resumes at the same step, offline too.
- The existing one-page form stays only for editing in Profile.
- The first-session screening is skipped when onboarding already answered it; it still shows for older profiles that never did.
- Guests can use the whole app without an account. Sign-in is offered later, where it helps: after the first session ("Save your progress"), and when a guest taps the AI food estimate.
- **BREAKING** (UX only): first run is no longer a single form; tests and e2e flows that fill the old setup form need updating.

## Capabilities

### New Capabilities
- `onboarding`: the first-run flow for a new person: steps, order, resume, skip rules, finishing into Home, and the later sign-in asks for guests.

### Modified Capabilities
- `user-profile`: the first-run requirement moves from a single "Who is using this phone?" form to the onboarding steps; required fields and validation stay the same.
- `safety-screening`: the first screening may be answered in onboarding, and the first session only asks it when it is still missing.
- `push-notifications`: reminders can also be turned on during onboarding, not only in Settings, and still stay off unless the person turns them on.

## Out of scope

- The landing page and the login screen (their own threads and changes).
- Open sign-up backend work: a home per new user, removing the allowlist, AI cost caps (Login thread).
- Friends circle (F42) and any partner pairing.
- Exercise tutorials or a gym guide (F33).

## Impact

- `src/features/profile/SetupScreen.tsx` becomes a stepper; `ProfileForm` stays for Profile editing. Validation reuses `profileSchema`.
- `src/app/Layout.tsx` redirect logic: "has profile" becomes "finished onboarding".
- Safety: reuse `savePain(..., "screening")` rows so `PreSessionCheck` knows screening is done.
- Week plan: write this week's plan row from the picked days.
- Reminders: push needs an account and on iPhone a Home Screen install, so for guests the step stores the chosen hour locally and turns reminders on at sign-in (see design).
- Dexie: a small onboarding progress record (current step, draft answers). No Supabase table or RLS change.
- Note: `openspec/config.yaml` context still describes the two-person, partner-based plan. It may need a refresh in a separate change.
