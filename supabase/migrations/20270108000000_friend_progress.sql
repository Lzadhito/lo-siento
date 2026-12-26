-- FB-051: friends can open your profile and see your progress.
-- Two new choices, both off until the person turns them on. The older share_with_friends only promised
-- "finished sessions, never weights", so it doesn't open any of this.
-- Friends still never read raw tables: friend_progress() returns fixed safe facts and checks every choice itself.
alter table public.profiles
  add column share_progress boolean not null default false,    -- workouts so far and the lifting charts
  add column share_body_weight boolean not null default false; -- the body weight chart; only counts while share_progress is on

-- Null when p_user isn't an active friend, so the answer never tells who has an account.
-- Not shared: only the name, which my_friends() already gives. Never: food, waist, pain, soreness, notes, reps left,
-- level, or which weeks had no workout.
create or replace function public.friend_progress(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  p public.profiles;
  since date := (now() at time zone 'Asia/Jakarta')::date - 365;
begin
  if auth.uid() is null or p_user = auth.uid() or not public.are_friends(auth.uid(), p_user) then return null; end if;
  select * into p from public.profiles where user_id = p_user and deleted_at is null;
  if not found then return null; end if;
  if not p.share_progress then
    return jsonb_build_object('display_name', p.display_name, 'shared', false);
  end if;
  return jsonb_build_object(
    'display_name', p.display_name,
    'shared', true,
    'workouts',
      (select count(*) from public.workout_sessions w
       where w.user_id = p_user and w.deleted_at is null and w.finished_at is not null
         and exists (select 1 from public.set_logs s where s.session_id = w.id and s.deleted_at is null))
      + (select count(*) from public.class_logs c where c.user_id = p_user and c.deleted_at is null),
    -- The heaviest set of each exercise per day.
    'lifts', coalesce((
      select jsonb_agg(jsonb_build_object('exercise_id', x.exercise_id, 'day', x.day, 'kg', x.weight_kg, 'reps', x.reps) order by x.day, x.exercise_id)
      from (
        select distinct on (s.exercise_id, d.day) s.exercise_id, d.day, s.weight_kg, s.reps
        from public.set_logs s
        join public.workout_sessions w on w.id = s.session_id and w.user_id = p_user and w.deleted_at is null and w.finished_at is not null
        cross join lateral (select (w.finished_at at time zone 'Asia/Jakarta')::date as day) d
        where s.user_id = p_user and s.deleted_at is null and d.day >= since
        order by s.exercise_id, d.day, coalesce(s.weight_kg, 0) desc, s.reps desc
      ) x), '[]'::jsonb),
    -- Null: not shared. An empty list: shared, nothing logged yet.
    'body', case when p.share_body_weight then coalesce((
      select jsonb_agg(jsonb_build_object('day', b.date, 'kg', b.weight_kg) order by b.date)
      from public.body_metrics b
      where b.user_id = p_user and b.deleted_at is null and b.weight_kg is not null and b.date >= since), '[]'::jsonb) end
  );
end $$;

revoke execute on function public.friend_progress(uuid) from public, anon;
grant execute on function public.friend_progress(uuid) to authenticated;
