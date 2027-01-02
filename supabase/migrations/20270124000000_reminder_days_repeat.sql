-- FB-100: Home has no fixed days any more. The days picked for reminders (Settings) now repeat every week:
-- use the latest pick up to this week instead of only this week's row.
create or replace function public.due_workout_reminders(at timestamptz default now())
returns table (endpoint text, p256dh text, auth text)
language sql stable security definer set search_path = public as $$
  with local as (select (at at time zone 'Asia/Jakarta') as t)
  select s.endpoint, s.p256dh, s.auth
  from public.notify_prefs p
  cross join local
  join public.push_subscriptions s on s.user_id = p.user_id
  cross join lateral (
    select w.days from public.week_plans w
    where w.user_id = p.user_id and w.deleted_at is null and w.week <= (date_trunc('week', local.t))::date
    order by w.week desc, w.updated_at desc
    limit 1
  ) wp
  where p.remind_workout and p.remind_hour = extract(hour from local.t)
    and ((extract(isodow from local.t))::int - 1)::smallint = any (wp.days)
    and not exists (
      select 1 from public.workout_sessions w
      where w.user_id = p.user_id and w.deleted_at is null and (w.started_at at time zone 'Asia/Jakarta')::date = local.t::date
    )
$$;
