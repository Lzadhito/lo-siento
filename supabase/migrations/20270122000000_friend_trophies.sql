-- FB-083: a friend's crown and achievements on their profile. The rules live in the app, so the owner's phone saves the
-- outcome here, and only while progress is shared: {"crown": 3, "achievements": ["sessions-10"]}. Never food ones.
alter table public.profiles add column if not exists trophies jsonb
  check (trophies is null or (jsonb_typeof(trophies) = 'object' and jsonb_typeof(trophies -> 'achievements') = 'array' and pg_column_size(trophies) <= 2000));

-- friend_progress() as in 20270121000000_friend_levels.sql, with `trophies` added: still only while the friend shares progress.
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
    -- Earned ones only, worked out by the owner's phone. Null until it has sent them.
    'trophies', p.trophies,
    -- For the strength levels (RULES.md): each workout counts with its second-best set of a move; the best of those, ever.
    -- The phone turns them into levels, because those need the exercise content.
    'level_sets', coalesce((
      select jsonb_agg(jsonb_build_object('exercise_id', y.exercise_id, 'kg', y.weight_kg, 'reps', y.reps) order by y.exercise_id)
      from (
        select distinct on (z.exercise_id) z.exercise_id, z.weight_kg, z.reps
        from (
          select s.exercise_id, s.weight_kg, s.reps, v.score,
            row_number() over (partition by s.session_id, s.exercise_id order by v.score desc, s.set_no) as nth
          from public.set_logs s
          join public.workout_sessions w on w.id = s.session_id and w.user_id = p_user and w.deleted_at is null and w.finished_at is not null
          cross join lateral (select s.weight_kg * (1 + least(s.reps, 25) / 30.0) as score) v
          where s.user_id = p_user and s.deleted_at is null and s.weight_kg > 0 and s.reps > 0
        ) z
        where z.nth = 2
        order by z.exercise_id, z.score desc
      ) y), '[]'::jsonb),
    -- Null: not shared. An empty list: shared, nothing logged yet.
    'body', case when p.share_body_weight then coalesce((
      select jsonb_agg(jsonb_build_object('day', b.date, 'kg', b.weight_kg) order by b.date)
      from public.body_metrics b
      where b.user_id = p_user and b.deleted_at is null and b.weight_kg is not null and b.date >= since), '[]'::jsonb) end
  );
end $$;
