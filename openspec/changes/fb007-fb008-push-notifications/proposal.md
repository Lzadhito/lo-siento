# Proposal: Workout reminder and partner push (FB-007, FB-008)

## Why
A gentle nudge on a day you planned helps consistency (FB-007). Knowing your partner is at the gym can be a nice push to go too (FB-008). Both must stay calm and private.

## What Changes
- Web push (VAPID). A phone subscribes from Settings → Notifications ("Turn on notifications"). Needs an account and signal; nothing at the gym depends on it.
- **FB-007 reminder:** "Gym day on your plan. Even a short session counts." Sent at the person's chosen hour (05:00-21:00, Jakarta), **only on days in their week plan (FB-006)**, and not if they already started a session that day. No plan, no reminder.
- **FB-008 partner push:** "Ann is working out. Cheer them on later, or join in." Sent when a session starts, only if **both sides opt in**: the sender turned on "Tell my partner when I start" **and** shares with the partner; the receiver turned on "Tell me when my partner starts"; same household. Carries only the name.
- All decided in the database: `partner_push_targets` and `due_workout_reminders` (security definer, service role only; the app can't call them). New owner-only tables `push_subscriptions`, `notify_prefs` (all off by default). RLS tests cover every opt-in combination.
- Edge Functions `notify-partner` (called by the app after a session starts and syncs) and `workout-reminders` (hourly schedule with `x-cron-secret`). Gone subscriptions (404/410) are deleted.
- Service worker gets push and notification-click handlers (`public/push-sw.js`).

Assumptions (Dito didn't answer): reminders only on planned days; partner push on session start (not finish); one reminder time per day.

## Capabilities

### New Capabilities
- `push-notifications`: opt-in workout reminder and partner push.

## Impact
- `supabase/migrations/20270102000000_push.sql`, `supabase/tests/{rls,shim}.sql`, `supabase/functions/{notify-partner,workout-reminders,_shared/push.ts,_deno/webpush.ts}`.
- `src/features/notify/*`, `SettingsScreen.tsx`, `SessionScreen.tsx`, `public/push-sw.js`, `vite.config.ts`.
- Docs: SETUP_BACKEND step 5, DATA_MODEL, LAUNCH.
- Needs a person: VAPID keys, secrets, deploy, hourly schedule, test on phones.
