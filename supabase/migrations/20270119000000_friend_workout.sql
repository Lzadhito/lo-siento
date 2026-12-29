-- FB-083: tapping a friend's workout in the feed opens it.
-- Friends still never read raw tables: this returns fixed safe facts, for exactly what friend_can_see() lets them cheer.
-- A gym session: which exercises and how many sets. Weights and reps only while the owner shares progress.
-- A class or walk: its type and minutes. Never: a name typed by hand, effort, body parts, soreness, pain, swaps or notes.
-- Null when it isn't theirs to see, so the answer never tells whether it exists.
create or replace function public.friend_workout(p_session uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  owner uuid;
  progress boolean;
begin
  if auth.uid() is null then return null; end if;
  select w.user_id into owner from public.workout_sessions w where w.id = p_session;
  if owner is null then
    return (select jsonb_build_object('type', c.class_type, 'minutes', c.duration_min) from public.class_logs c
      where c.id = p_session and public.friend_can_see(auth.uid(), c.user_id, p_session));
  end if;
  if not public.friend_can_see(auth.uid(), owner, p_session) then return null; end if;
  select p.share_progress into progress from public.profiles p where p.user_id = owner;
  return jsonb_build_object('exercises', coalesce((
    select jsonb_agg(jsonb_build_object('exercise_id', x.exercise_id, 'sets', x.sets) || case when progress then jsonb_build_object('lifts', x.lifts) else '{}'::jsonb end order by x.first, x.exercise_id)
    from (
      select s.exercise_id, count(*) as sets, min(s.created_at) as first,
        jsonb_agg(jsonb_build_object('kg', s.weight_kg, 'reps', s.reps) order by s.set_no, s.created_at) as lifts
      from public.set_logs s
      where s.session_id = p_session and s.user_id = owner and s.deleted_at is null
      group by s.exercise_id
    ) x), '[]'::jsonb));
end $$;

revoke execute on function public.friend_workout(uuid) from public, anon;
grant execute on function public.friend_workout(uuid) to authenticated;
