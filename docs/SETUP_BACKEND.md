# Backend setup (cp07, one-time, done by a person)

The app works fully offline without any of this. These steps turn on login, sync and friends.

## 1. Supabase project (free plan)
1. Create a project at supabase.com. Note the **Project URL** and the **anon public key** (Project Settings → API).
2. Open **SQL Editor** and run, in order, the files in `supabase/migrations/` (or use the Supabase CLI: `supabase link` then `supabase db push`).
3. Add your household and the two Google emails (SQL Editor):
   ```sql
   insert into households (name) values ('home') returning id;
   insert into allowed_emails (email, household_id) values
     ('first.person@gmail.com', '<id from above>'),
     ('second.person@gmail.com', '<id from above>');
   ```
   Only these emails can sign up. Anyone else is refused.

## 2. Google login
1. In Google Cloud Console, create an OAuth client (Web application). Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`.
2. In Supabase → Authentication → Sign In / Providers → Google: paste the client id and secret, enable it.
3. In Supabase → Authentication → URL Configuration: set **Site URL** to `https://sidequest.lzadhito.com` and add `https://sidequest.lzadhito.com/settings` (plus `http://localhost:5173/settings` for dev) to **Redirect URLs**.

## 3. Netlify
1. Create a site from the GitHub repo. Build command and publish folder come from `netlify.toml`.
   Then add `sidequest.lzadhito.com` under Domain management and point a `sidequest` CNAME at `<site>.netlify.app`. Local data and the installed app belong to one address, so sign in and sync on the old one before moving.
2. Site configuration → Environment variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Both are public by design; privacy is enforced by RLS.
3. Never put `MODEL_API_KEY` or the service role key in Netlify.
4. Budget: production deploys cost credits on the free plan. Deploy from `master` only (see ARCHITECTURE.md).

## 4. AI food estimate (cp08)
1. Read Meta's official Model API docs, pricing and data-use terms (couldn't be loaded from the build environment; the request format follows third-party docs and must be checked).
2. Secrets (Supabase → Edge Functions → Secrets, or `supabase secrets set`): `MODEL_API_KEY` (required), `MODEL_NAME` (default `muse-ember-1.1`), `MODEL_BASE_URL` (default `https://api.meta.ai/v1`), `MODEL_REASONING_EFFORT` (default `low`), `AI_DAILY_LIMIT` (default 40 per person per day).
3. Deploy: `supabase functions deploy estimate-food`.
4. Fill `supabase/tests/ai-foods.json` with 20 known values (labels or TKPI, with the source), then `MODEL_API_KEY=... pnpm test:ai`. Pass = median difference ≤ 25%.

## 5. Notifications (FB-007, FB-008), optional
Everything is off until each person turns it on in Settings → Notifications. Who gets a push is decided in the database (`partner_push_targets`, `friend_push_targets`, `poke_push_targets`, `due_workout_reminders`), callable only with the service role.
1. Make VAPID keys once: `npx web-push generate-vapid-keys`.
2. Netlify environment variable: `VITE_VAPID_PUBLIC_KEY` (the public key; public by design).
3. Supabase secrets: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (e.g. `mailto:you@example.com`), `CRON_SECRET` (any long random string).
4. Deploy: `supabase functions deploy notify-partner` and `supabase functions deploy workout-reminders --no-verify-jwt` (the second is called by the schedule with `x-cron-secret`, not by a user).
5. Schedule reminders every hour (Supabase → Integrations → Cron, or SQL with `pg_cron` and `pg_net`):
   ```sql
   select cron.schedule('workout-reminders', '0 * * * *', $$
     select net.http_post(
       url := 'https://<project-ref>.supabase.co/functions/v1/workout-reminders',
       headers := jsonb_build_object('x-cron-secret', '<CRON_SECRET>')
     ) $$);
   ```
6. iPhone: push works only after Add to Home Screen (iOS 16.4+), opened from the Home Screen icon.
7. Check: be friends on two phones. Turn on "Friends' starts and pokes" on one and "Tell my friends when I start" (with "Friends can see my sessions" on) on the other, then start a session. Poke from the other phone too.

## 6. Check on both phones
- Install from Safari/Chrome → Add to Home Screen.
- Avatar (top right) → Settings → **Sign in with Google**. On iPhone, check whether the redirect comes back to the installed app or opens Safari (known risk).
- After signing in once, turn on airplane mode and reopen the app: it should still open and work.
- Avatar (top right) → Friends: invite the other phone's Google email, accept on the other phone. **Friends can see my sessions** is off by default; turn it on, finish a session, then on the other phone tap Sync now and see it in the feed.

## 7. Run the privacy tests yourself
`pnpm test:rls` runs the RLS checks on a throwaway local Postgres (needs Postgres 16 installed). It doesn't touch your Supabase project.

## Limit to understand
RLS doesn't restrict the Supabase project owner. Anyone with dashboard access or the service key can read all data. Talk this through before turning sharing on (ARCHITECTURE.md "Privacy").
