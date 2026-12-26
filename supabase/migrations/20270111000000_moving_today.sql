-- FB-049 (openspec train-together, step 2): "Moving today?" with one-tap answers, and Together days.

-- A question is a poke with a kind. Null: sent by an older app version, shown as "anything".
alter table public.pokes
  add column kind text check (kind in ('gym', 'walk', 'any')),
  add column answer text check (answer in ('in', 'later', 'next'));

-- Only answer_poke() sets an answer, and a sent question can't be pointed at someone else afterwards: the insert
-- check only looked at the first receiver.
create function public.poke_fixed() returns trigger
language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    new.answer := null;
    return new;
  end if;
  new.from_user := old.from_user;
  new.to_user := old.to_user;
  new.day := old.day;
  new.kind := old.kind;
  if auth.uid() is distinct from old.to_user then new.answer := old.answer; end if;
  return new;
end $$;
create trigger poke_fixed before insert or update on public.pokes for each row execute function public.poke_fixed();

-- The receiver's one tap. Anything else (someone else's question, no friends any more, another day, answered already)
-- changes nothing and says nothing, so an answer sent too late never holds up the phone's outbox.
create function public.answer_poke(p_poke uuid, p_answer text) returns void
language sql volatile security definer set search_path = public as $$
  update public.pokes
  set answer = p_answer, updated_at = greatest(now(), updated_at + interval '1 millisecond') -- newer than the sender's copy, whatever their clock says
  where id = p_poke and to_user = auth.uid() and deleted_at is null and answer is null
    and day = (now() at time zone 'Asia/Jakarta')::date
    and public.are_friends(from_user, to_user)
$$;

-- ---------------------------------------------------------------------------
-- Together days.
-- The Jakarta days on which this person had a workout that counts and that friends may see. Sharing off: none.
-- Classes and walks need their own yes, or a Together day would give them away.
create function public.shared_workout_days(person uuid, since date) returns setof date
language sql stable security definer set search_path = public as $$
  with p as (select share_classes_with_friends as classes from public.profiles where user_id = person and deleted_at is null and share_with_friends)
  select (w.finished_at at time zone 'Asia/Jakarta')::date
  from public.workout_sessions w, p
  where w.user_id = person and w.deleted_at is null and (w.finished_at at time zone 'Asia/Jakarta')::date >= since
    and exists (select 1 from public.set_logs s where s.session_id = w.id and s.deleted_at is null)
  union
  select c.done_on from public.class_logs c, p
  where p.classes and c.user_id = person and c.deleted_at is null and c.done_on >= since
  group by c.done_on
  -- A class counts by itself, walks and other easy cardio from 15 minutes a day (RULES.md "Walks").
  having bool_or(c.class_type not in ('walk', 'bike', 'elliptical')) or sum(c.duration_min) >= 15
$$;

-- Today and yesterday, with each friend who also trained that day. The same rule for both, so both get it or neither.
create function public.together_days()
returns table (day date, user_id uuid, display_name text)
language sql stable security definer set search_path = public as $$
  with d as (select (now() at time zone 'Asia/Jakarta')::date as today),
  mine as (select x as day from d, public.shared_workout_days(auth.uid(), d.today - 1) x where x <= d.today),
  friend as (
    select case when f.user_a = auth.uid() then f.user_b else f.user_a end as id
    from public.friendships f
    where auth.uid() in (f.user_a, f.user_b) and f.status = 'active' and f.deleted_at is null and exists (select 1 from mine)
  )
  select m.day, f.id, p.display_name
  from friend f
  join public.profiles p on p.user_id = f.id and p.deleted_at is null
  cross join d
  cross join lateral public.shared_workout_days(f.id, d.today - 1) t
  join mine m on m.day = t
$$;

-- ---------------------------------------------------------------------------
-- Pushes (server only). A question only on its own day, and now with its kind.
drop function public.poke_push_targets(uuid, uuid);
create function public.poke_push_targets(sender uuid, poke uuid)
returns table (user_id uuid, endpoint text, p256dh text, auth text, sender_name text, kind text)
language sql stable security definer set search_path = public as $$
  select s.user_id, s.endpoint, s.p256dh, s.auth, me.display_name, k.kind
  from public.pokes k
  join public.profiles me on me.user_id = k.from_user and me.deleted_at is null
  join public.notify_prefs tp on tp.user_id = k.to_user and tp.hear_friends
  join public.push_subscriptions s on s.user_id = k.to_user
  where k.id = poke and k.from_user = sender and k.deleted_at is null and k.answer is null
    and k.day = (now() at time zone 'Asia/Jakarta')::date
    and public.are_friends(k.from_user, k.to_user)
$$;

-- The answer, to whoever asked. "Next time" stays in the app: it shouldn't buzz, nor use up one of the two pushes a day.
create function public.answer_push_targets(sender uuid, poke uuid)
returns table (user_id uuid, endpoint text, p256dh text, auth text, sender_name text, answer text)
language sql stable security definer set search_path = public as $$
  select s.user_id, s.endpoint, s.p256dh, s.auth, me.display_name, k.answer
  from public.pokes k
  join public.profiles me on me.user_id = k.to_user and me.deleted_at is null
  join public.notify_prefs tp on tp.user_id = k.from_user and tp.hear_friends
  join public.push_subscriptions s on s.user_id = k.from_user
  where k.id = poke and k.to_user = sender and k.deleted_at is null and k.answer in ('in', 'later')
    and k.day = (now() at time zone 'Asia/Jakarta')::date
    and public.are_friends(k.from_user, k.to_user)
$$;

-- ---------------------------------------------------------------------------
revoke execute on function public.answer_poke(uuid, text), public.together_days(), public.shared_workout_days(uuid, date),
  public.poke_push_targets(uuid, uuid), public.answer_push_targets(uuid, uuid) from public, anon, authenticated;
grant execute on function public.answer_poke(uuid, text), public.together_days() to authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.poke_push_targets(uuid, uuid), public.answer_push_targets(uuid, uuid) to service_role;
  end if;
end $$;
