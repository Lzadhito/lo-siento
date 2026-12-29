-- FB-083 (openspec friends-main-draw, step 1): level ups and quiet friends in the feed, and a poke.
-- Friends still never read raw tables: both functions below return fixed safe facts and check every choice themselves.

-- The strength levels a workout raised, as [{"group": "legs", "level": 4}]. Worked out by the phone, because levels need
-- the exercise content. Readers map the group to a name themselves, so nothing typed here is ever shown.
alter table public.workout_sessions add column if not exists level_ups jsonb
  check (level_ups is null or (jsonb_typeof(level_ups) = 'array' and jsonb_array_length(level_ups) <= 6 and pg_column_size(level_ups) <= 1000));

-- "Friends can see when I'm quiet". Only counts while share_with_friends is on.
alter table public.profiles add column if not exists share_quiet boolean not null default true;

alter table public.pokes drop constraint if exists pokes_kind_check;
alter table public.pokes add constraint pokes_kind_check check (kind in ('gym', 'walk', 'any', 'poke'));

-- A level comes from the weights, so it needs the progress switch too.
create or replace function public.friend_level_ups()
returns table (session_id uuid, user_id uuid, level_ups jsonb)
language sql stable security definer set search_path = public as $$
  select w.id, w.user_id, w.level_ups
  from public.workout_sessions w
  join public.profiles p on p.user_id = w.user_id and p.deleted_at is null and p.share_with_friends and p.share_progress
  where public.are_friends(auth.uid(), w.user_id) and w.user_id <> auth.uid()
    and w.deleted_at is null and w.finished_at > now() - interval '14 days' and w.level_ups is not null
  order by w.finished_at desc
  limit 100
$$;

-- Friends whose last workout that friends may see was 4 to 30 Jakarta days ago, and that day.
-- A newer class or walk they keep private: not returned, because the day would be wrong and must not be given away.
create or replace function public.friend_quiet()
returns table (user_id uuid, last_day date)
language sql stable security definer set search_path = public as $$
  with d as (select (now() at time zone 'Asia/Jakarta')::date as today),
  friend as (
    select p.user_id, coalesce(p.share_classes_with_friends, false) as classes
    from public.friendships f
    join public.profiles p on p.user_id = (case when f.user_a = auth.uid() then f.user_b else f.user_a end)
      and p.deleted_at is null and p.share_with_friends and p.share_quiet
    where auth.uid() in (f.user_a, f.user_b) and f.status = 'active' and f.deleted_at is null
  ),
  seen as (
    select f.user_id, f.classes,
      (select max((w.finished_at at time zone 'Asia/Jakarta')::date) from public.workout_sessions w
        where w.user_id = f.user_id and w.deleted_at is null and w.finished_at is not null) as gym,
      (select max(c.done_on) from public.class_logs c where c.user_id = f.user_id and c.deleted_at is null) as class
    from friend f
  )
  select s.user_id, l.day
  from seen s cross join d
  cross join lateral (select case when s.classes then greatest(s.gym, s.class) else s.gym end as day) l
  where l.day between d.today - 30 and d.today - 4
    and (s.classes or s.class is null or s.class <= l.day)
$$;

revoke execute on function public.friend_level_ups(), public.friend_quiet() from public, anon;
grant execute on function public.friend_level_ups(), public.friend_quiet() to authenticated;
