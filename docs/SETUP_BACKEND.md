# Backend setup (cp07, one-time, done by a person)

The app works fully offline without any of this. These steps turn on login, sync and friends.

## 1. Supabase project (free plan)
1. Create a project at supabase.com. Note the **Project URL** and the **anon public key** (Project Settings → API).
2. Open **SQL Editor** and run, in order, the files in `supabase/migrations/` (or use the Supabase CLI: `supabase link` then `supabase db push`).
3. Sign-up is open to any Google account; there is no list to fill in. Each account gets its own private household by itself.
4. Deploy the account delete function: `supabase functions deploy delete-account`. It needs no secrets of its own. After that, GitHub Actions redeploys it when it changes on `master` (`.github/workflows/deploy-delete-account.yml`, needs the repository secret `SUPABASE_ACCESS_TOKEN`).

## 2. Google login
1. In Google Cloud Console, create an OAuth client (Web application). Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`.
2. In Supabase → Authentication → Sign In / Providers → Google: paste the client id and secret, enable it.
3. In Supabase → Authentication → URL Configuration: set **Site URL** to the app URL and add it (plus `http://localhost:5173` for dev) to **Redirect URLs**, each with `/**` (sign-in comes back to `/login`).
4. While the Google consent screen is in **Testing**, only its listed test users can sign in. Publish it (needs a privacy page address) to let everyone in.

## 3. Cloudflare (hosting)
Workers static assets; `wrangler.jsonc` sets what is served, `public/_headers` sets caching.
1. Cloudflare dashboard → Workers & Pages → Create → import the GitHub repo. Project name: `side-quest` (same as `wrangler.jsonc`).
2. Build command `bun run build`, deploy command `npx wrangler@4.176.2 deploy`, production branch `master`.
3. Build variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (and `VITE_VAPID_PUBLIC_KEY` for push). All public by design; privacy is enforced by RLS. Never put `MODEL_API_KEY` or the service role key in Cloudflare.
4. Previews: branch builds have their own build command setting; use `bun run build` there too. They deploy with `npx wrangler preview` (needs the `previews` block in `wrangler.jsonc`). Each gets its own `workers.dev` address. Google sign-in comes back to a preview only if `<preview address>/login` is in Supabase Redirect URLs.
5. Custom domain: Worker → Settings → Domains & Routes → Add → Custom Domain → `sidequest.lzadhito.com`. Needs `lzadhito.com` as a zone on Cloudflare, and no existing `sidequest` CNAME record.

### Moving from Netlify
Phone data and the installed app belong to one address. On `sidequest.lzadhito.com` they carry over. On a `netlify.app` address they don't: sign in on the old address first so everything is sent, then sign in on the new one to get it back.

After the move is confirmed: delete `netlify.toml`, the Netlify site, and the badge notes in code and docs.

## 4. AI food estimate (cp08)
1. Read Meta's official Model API docs, pricing and data-use terms (couldn't be loaded from the build environment; the request format follows third-party docs and must be checked).
2. Secrets (Supabase → Edge Functions → Secrets, or `supabase secrets set`): `MODEL_API_KEY` (required), `MODEL_NAME` (default `muse-ember-1.1`), `MODEL_BASE_URL` (default `https://api.meta.ai/v1`), `MODEL_REASONING_EFFORT` (default `low`), `AI_DAILY_LIMIT` (default 10 per person per day), `AI_GLOBAL_DAILY_LIMIT` (default 200 per day for the whole app).
3. Deploy: `supabase functions deploy estimate-food`.
4. Fill `supabase/tests/ai-foods.json` with 20 known values (labels or TKPI, with the source), then `MODEL_API_KEY=... bun run test:ai`. Pass = median difference ≤ 25%.

## 5. Notifications (FB-007, FB-008), optional
Everything is off until each person turns it on in Settings → Notifications. Who gets a push is decided in the database (`partner_push_targets`, `friend_push_targets`, `poke_push_targets`, `answer_push_targets`, `high_five_push_targets`, `due_workout_reminders`), callable only with the service role.
1. Make VAPID keys once: `npx web-push generate-vapid-keys`.
2. Cloudflare build variable: `VITE_VAPID_PUBLIC_KEY` (the public key; public by design).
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
7. Check: be friends on two phones. Turn on "Friends' starts, questions and high fives" on one and "Tell my friends when I start" (with "Friends can see my sessions" on) on the other, then start a session. Ask "Moving today?", answer and high five from the other phone too. Friend pushes stop after two a day per person.

## Istiqamah workout habit, optional
Istiqamah ticks its "Workout" habit on days with a workout here, and adds that habit with the whole history the first time. Only sessions synced to an account count, so the person must be signed in here too. It only gets dates, and only for the person asking: their Istiqamah sign-in is checked and matched by Google email, so both apps need the same Google account.
1. Run the migration `20270115000000_istiqamah.sql` (step 1).
2. Deploy: `supabase functions deploy workout-days --no-verify-jwt` (the caller's token is from Istiqamah; the function checks it itself). No secrets needed: Istiqamah's public address and key are in `_shared/istiqamah.ts`.

## 6. Check on both phones
- Install from Safari/Chrome → Add to Home Screen.
- Avatar (top right) → Settings → **Sign in with Google**. On iPhone, check whether the redirect comes back to the installed app or opens Safari (known risk).
- After signing in once, turn on airplane mode and reopen the app: it should still open and work.
- Friends (bottom bar, People): find the other person by name and follow, accept on the other phone. **Friends can see my sessions** (Profile, My details) is on for new accounts and stays off for older ones until turned on. Finish a session, then on the other phone tap Sync now and see it in the feed.

## 7. Run the privacy tests yourself
`bun run test:rls` runs the RLS checks on a throwaway local Postgres (needs Postgres 16 installed). It doesn't touch your Supabase project.

## Limit to understand
RLS doesn't restrict the Supabase project owner. Anyone with dashboard access or the service key can read all data. Talk this through before turning sharing on (ARCHITECTURE.md "Privacy").

## Analytics (optional)
Counts visits and returning users with PostHog Cloud (free tier). Off unless set.
1. Sign up at posthog.com, create a project, copy the Project API key (`phc_...`) and choose the **US Cloud** region.
2. Cloudflare build variables: `VITE_POSTHOG_KEY` (required, public by design). `VITE_POSTHOG_HOST` is not needed (defaults to US Cloud, `https://us.i.posthog.com`). Redeploy.
3. Reports: PostHog > Product analytics > Retention (do people come back), Web analytics (visitors, pages), Activity (live events). Events: `app_open` (with `display_mode`), `pwa_install`, `session_finished`, `food_logged`.
4. Stay out of your own numbers: open the app once on each of your devices with `?analytics=off` (undo with `?analytics=on`). Dev builds never send anything.
posthog-js is a separate chunk, fetched only after the page has loaded and the browser is idle (not precached, not in the startup bundle). Autocapture, session recording and surveys are off. Only masked page paths (ids in friend URLs replaced by `:id`) and the event names are sent, with a random anonymous id kept in localStorage (no cookies). Respects Do Not Track.
