-- FB-083 (openspec friends-main-draw, step 3): a race between two friends, first to a number of workouts both agree on.
-- Nobody reads the table: every way in or out is a function below, and only the two racers get anything back.
create table if not exists public.races (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references auth.users(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  goal smallint not null check (goal between 2 and 30),
  proposed_by uuid not null, -- who named the goal; the other one says yes
  started_on date, -- Asia/Jakarta, null until both agree
  created_at timestamptz not null default now(),
  ended_at timestamptz, -- not now, taken back, left, or no longer friends
  check (from_user <> to_user and proposed_by in (from_user, to_user))
);
create index if not exists races_from on public.races (from_user) where ended_at is null;
create index if not exists races_to on public.races (to_user) where ended_at is null;
alter table public.races enable row level security;
revoke all on public.races from anon, authenticated;

-- Days with a workout that counts, the same rule as shared_workout_days(). Without the sharing switches: saying yes to a
-- race is the yes to its number, and only the number leaves the server.
create or replace function public.race_days(person uuid, since date) returns setof date
language sql stable security definer set search_path = public as $$
  with t as (select (now() at time zone 'Asia/Jakarta')::date as today)
  select (w.finished_at at time zone 'Asia/Jakarta')::date
  from public.workout_sessions w, t
  where w.user_id = person and w.deleted_at is null and (w.finished_at at time zone 'Asia/Jakarta')::date between since and t.today
    and exists (select 1 from public.set_logs s where s.session_id = w.id and s.deleted_at is null)
  union
  select c.done_on from public.class_logs c, t
  where c.user_id = person and c.deleted_at is null and c.done_on between since and t.today
  group by c.done_on
  having bool_or(c.class_type not in ('walk', 'bike', 'elliptical')) or sum(c.duration_min) >= 15
$$;

-- The day someone got to the goal, null while they haven't.
create or replace function public.race_goal_day(person uuid, since date, goal int) returns date
language sql stable security definer set search_path = public as $$
  select d from public.race_days(person, since) d order by d offset goal - 1 limit 1
$$;

-- Asks a friend. One open race per pair: null when there is one, or they aren't a friend.
create or replace function public.start_race(p_user uuid, p_goal int) returns uuid
language plpgsql volatile security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  made uuid;
begin
  if me is null or p_user is null or not public.are_friends(me, p_user) then return null; end if;
  perform pg_advisory_xact_lock(hashtext('race:' || least(me, p_user) || greatest(me, p_user)));
  if exists (
    select 1 from public.races r
    where least(r.from_user, r.to_user) = least(me, p_user) and greatest(r.from_user, r.to_user) = greatest(me, p_user) and r.ended_at is null
      and case when r.started_on is null then r.created_at > now() - interval '14 days'
        else coalesce(public.race_goal_day(r.from_user, r.started_on, r.goal), public.race_goal_day(r.to_user, r.started_on, r.goal)) is null end
  ) then return null; end if;
  insert into public.races (from_user, to_user, goal, proposed_by) values (me, p_user, p_goal, me) returning id into made;
  return made;
end $$;

-- 'yes' starts it today, 'change' names another goal for the other one to say yes to, 'leave' ends it for both.
create or replace function public.answer_race(p_id uuid, p_action text, p_goal int default null) returns boolean
language plpgsql volatile security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if p_action = 'leave' then
    update public.races set ended_at = now() where id = p_id and me in (from_user, to_user) and ended_at is null;
  elsif p_action in ('yes', 'change') then
    if p_action = 'change' and p_goal is null then return false; end if;
    update public.races set
      started_on = case when p_action = 'yes' then (now() at time zone 'Asia/Jakarta')::date end,
      goal = case when p_action = 'change' then p_goal else goal end,
      proposed_by = case when p_action = 'change' then me else proposed_by end,
      created_at = case when p_action = 'change' then now() else created_at end
    where id = p_id and me in (from_user, to_user) and proposed_by <> me and started_on is null and ended_at is null
      -- A yes is to the goal they saw.
      and (p_action = 'change' or p_goal is null or goal = p_goal)
      and created_at > now() - interval '14 days' and public.are_friends(from_user, to_user);
  else
    return false;
  end if;
  return found;
end $$;

-- Mine only. An ask lasts 14 days, a finished race stays 7 days. Counts stop on the day somebody got there.
-- result: 'me', 'them' or 'both' (the same day), null while it runs.
create or replace function public.my_races()
returns table (id uuid, user_id uuid, goal int, my_turn boolean, started_on date, mine int, theirs int, finished_on date, result text)
language sql stable security definer set search_path = public as $$
  with r as (
    select x.*, case when x.from_user = auth.uid() then x.to_user else x.from_user end as other
    from public.races x
    where auth.uid() in (x.from_user, x.to_user) and x.ended_at is null and public.are_friends(x.from_user, x.to_user)
      and (x.started_on is not null or x.created_at > now() - interval '14 days')
  ),
  g as (
    select r.*, case when r.started_on is not null then public.race_goal_day(auth.uid(), r.started_on, r.goal) end as my_day,
      case when r.started_on is not null then public.race_goal_day(r.other, r.started_on, r.goal) end as their_day
    from r
  ),
  f as (select g.*, least(g.my_day, g.their_day) as done from g)
  select f.id, f.other, f.goal::int, f.started_on is null and f.proposed_by <> auth.uid(), f.started_on,
    (case when f.started_on is null then 0 else (select count(*) from public.race_days(auth.uid(), f.started_on) d where f.done is null or d <= f.done) end)::int,
    (case when f.started_on is null then 0 else (select count(*) from public.race_days(f.other, f.started_on) d where f.done is null or d <= f.done) end)::int,
    f.done,
    case when f.done is null then null when f.my_day = f.their_day then 'both' when f.my_day = f.done then 'me' else 'them' end
  from f
  where f.done is null or f.done > (now() at time zone 'Asia/Jakarta')::date - 7
  order by f.created_at desc
$$;

-- Unfollowing ends the race for good, also when they become friends again.
create or replace function public.end_races_with_friendship() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.deleted_at is not null or new.status <> 'active' then
    update public.races set ended_at = now()
    where ended_at is null and least(from_user, to_user) = new.user_a and greatest(from_user, to_user) = new.user_b;
  end if;
  return new;
end $$;
drop trigger if exists end_races on public.friendships;
create trigger end_races after update on public.friendships for each row execute function public.end_races_with_friendship();

-- Pushes (server only): an ask, another goal, or the yes. "Not now" sends none.
create or replace function public.race_push_targets(sender uuid, race uuid)
returns table (user_id uuid, endpoint text, p256dh text, auth text, sender_name text, goal int, started boolean)
language sql stable security definer set search_path = public as $$
  select s.user_id, s.endpoint, s.p256dh, s.auth, me.display_name, r.goal::int, r.started_on is not null
  from public.races r
  join public.profiles me on me.user_id = sender and me.deleted_at is null
  join public.notify_prefs tp on tp.user_id = (case when sender = r.from_user then r.to_user else r.from_user end) and tp.hear_friends
  join public.push_subscriptions s on s.user_id = tp.user_id
  where r.id = race and sender in (r.from_user, r.to_user) and r.ended_at is null and public.are_friends(r.from_user, r.to_user)
    and case when r.started_on is null then r.proposed_by = sender else r.proposed_by <> sender and r.started_on = (now() at time zone 'Asia/Jakarta')::date end
$$;

revoke execute on function public.race_days(uuid, date), public.race_goal_day(uuid, date, int), public.end_races_with_friendship(), public.start_race(uuid, int),
  public.answer_race(uuid, text, int), public.my_races(), public.race_push_targets(uuid, uuid) from public, anon, authenticated;
grant execute on function public.start_race(uuid, int), public.answer_race(uuid, text, int), public.my_races() to authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.race_push_targets(uuid, uuid) to service_role;
  end if;
end $$;
