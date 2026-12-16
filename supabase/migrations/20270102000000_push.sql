-- FB-007 (workout reminder) and FB-008 (partner started a session): web push, opt-in on both sides.
-- Who gets a push is decided here, in the database, not in the app (CLAUDE.md rule 1).

-- One row per phone that allowed notifications.
create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
create policy push_subscriptions_select on public.push_subscriptions for select using (user_id = auth.uid());
create policy push_subscriptions_insert on public.push_subscriptions for insert with check (user_id = auth.uid());
create policy push_subscriptions_update on public.push_subscriptions for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy push_subscriptions_delete on public.push_subscriptions for delete using (user_id = auth.uid());
grant select, insert, update, delete on public.push_subscriptions to authenticated;

-- Everything is off until the person turns it on.
create table public.notify_prefs (
  user_id uuid primary key references auth.users(id),
  remind_workout boolean not null default false,
  remind_hour smallint not null default 7 check (remind_hour between 5 and 21), -- Asia/Jakarta
  tell_partner boolean not null default false, -- send "I started a session" (also needs share_with_partner)
  hear_partner boolean not null default false, -- receive the partner's "started a session"
  updated_at timestamptz not null default now()
);
alter table public.notify_prefs enable row level security;
create policy notify_prefs_select on public.notify_prefs for select using (user_id = auth.uid());
create policy notify_prefs_insert on public.notify_prefs for insert with check (user_id = auth.uid());
create policy notify_prefs_update on public.notify_prefs for update using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.notify_prefs to authenticated;

-- FB-008: phones to tell that `sender` started session `session`. Empty unless ALL of these hold:
-- the session is the sender's, unfinished, started in the last 2 hours; the sender shares with the partner
-- and turned on tell_partner; the receiver is in the same household and turned on hear_partner.
-- Server only (Edge Function with the service role): never callable from the app.
create or replace function public.partner_push_targets(sender uuid, session uuid)
returns table (endpoint text, p256dh text, auth text, sender_name text)
language sql stable security definer set search_path = public as $$
  select s.endpoint, s.p256dh, s.auth, me.display_name
  from public.workout_sessions w
  join public.profiles me on me.user_id = sender and me.deleted_at is null
  join public.notify_prefs mp on mp.user_id = sender and mp.tell_partner
  join public.profiles them on them.household_id = me.household_id and them.user_id <> sender and them.deleted_at is null
  join public.notify_prefs tp on tp.user_id = them.user_id and tp.hear_partner
  join public.push_subscriptions s on s.user_id = them.user_id
  where w.id = session and w.user_id = sender and w.finished_at is null and w.deleted_at is null
    and w.started_at > now() - interval '2 hours'
    and me.share_with_partner and me.household_id is not null
$$;

-- FB-007: phones to remind now. Only on days the person put in this week's plan (FB-006), at their hour,
-- and only if they haven't started a session today. No plan, no reminder: never a nag.
create or replace function public.due_workout_reminders(at timestamptz default now())
returns table (endpoint text, p256dh text, auth text)
language sql stable security definer set search_path = public as $$
  with local as (select (at at time zone 'Asia/Jakarta') as t)
  select s.endpoint, s.p256dh, s.auth
  from public.notify_prefs p
  cross join local
  join public.push_subscriptions s on s.user_id = p.user_id
  join public.week_plans wp on wp.user_id = p.user_id and wp.deleted_at is null
    and wp.week = (date_trunc('week', local.t))::date
    and ((extract(isodow from local.t))::int - 1)::smallint = any (wp.days)
  where p.remind_workout and p.remind_hour = extract(hour from local.t)
    and not exists (
      select 1 from public.workout_sessions w
      where w.user_id = p.user_id and w.deleted_at is null and (w.started_at at time zone 'Asia/Jakarta')::date = local.t::date
    )
$$;

revoke execute on function public.partner_push_targets(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.due_workout_reminders(timestamptz) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.partner_push_targets(uuid, uuid) to service_role;
    grant execute on function public.due_workout_reminders(timestamptz) to service_role;
  end if;
end $$;
