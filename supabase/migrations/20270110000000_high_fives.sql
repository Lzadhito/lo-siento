-- FB-049 (openspec train-together, step 1): classes and walks for friends, a high five back, and its push.
-- Friends still never read raw tables: friend_moves() returns fixed safe facts, like friend_feed().

-- People who already share agreed to gym sessions only, so classes and walks are a second choice.
-- Null: not asked yet, which counts as no.
alter table public.profiles add column share_classes_with_friends boolean;

-- Classes and walks of the last 14 days. Only the kind: never the class name (it can be typed by hand), minutes,
-- effort, body parts or notes. A separate function, so app versions that only know friend_feed() keep working.
create function public.friend_moves()
returns table (session_id uuid, user_id uuid, display_name text, kind text, finished_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.id, c.user_id, p.display_name,
    case when c.class_type in ('walk', 'bike', 'elliptical') then c.class_type else 'class' end, c.done_at
  from public.class_logs c
  join public.profiles p on p.user_id = c.user_id and p.deleted_at is null and p.share_with_friends and p.share_classes_with_friends
  where public.are_friends(auth.uid(), c.user_id) and c.user_id <> auth.uid()
    and c.deleted_at is null and c.done_at > now() - interval '14 days'
  order by c.done_at desc
  limit 100
$$;

-- What a friend may cheer: exactly what friend_feed() and friend_moves() show.
create or replace function public.friend_can_see(viewer uuid, owner uuid, session uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select viewer <> owner and public.are_friends(viewer, owner) and exists (
    select 1 from public.profiles p
    where p.user_id = owner and p.share_with_friends and p.deleted_at is null and (
      exists (select 1 from public.workout_sessions w
        where w.user_id = owner and w.id = session and w.deleted_at is null and w.finished_at is not null
          and w.finished_at > now() - interval '14 days')
      or (p.share_classes_with_friends and exists (select 1 from public.class_logs c
        where c.user_id = owner and c.id = session and c.deleted_at is null and c.done_at > now() - interval '14 days'))
    )
  )
$$;

-- ---------------------------------------------------------------------------
-- The hand back: the owner of a workout may answer a friend who high fived it, and nobody else.
create function public.can_high_five_back(sender uuid, receiver uuid, session uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.are_friends(sender, receiver) and exists (
    select 1 from public.reactions r
    where r.from_user = receiver and r.to_user = sender and r.session_id = session and r.emoji = '✋' and r.deleted_at is null
  )
$$;

drop policy reactions_insert on public.reactions;
create policy reactions_insert on public.reactions for insert with check (
  from_user = auth.uid() and to_user <> auth.uid()
  and (
    (public.can_read(to_user) and exists (select 1 from public.workout_sessions s where s.id = session_id and s.user_id = to_user))
    or public.friend_can_see(auth.uid(), to_user, session_id)
    or (emoji = '✋' and public.can_high_five_back(auth.uid(), to_user, session_id))
  )
);

-- An update may not point a cheer at someone else: the insert check above only looked at the first receiver.
create function public.reaction_target_fixed() returns trigger
language plpgsql as $$
begin
  new.to_user := old.to_user;
  new.session_id := old.session_id;
  return new;
end $$;
create trigger reaction_target_fixed before update on public.reactions for each row execute function public.reaction_target_fixed();

-- ---------------------------------------------------------------------------
-- Pushes (server only). At most two friend pushes per person per Jakarta day, whatever their kind.
create table public.friend_push_counts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  day date not null,
  sent smallint not null
);
alter table public.friend_push_counts enable row level security; -- no policies: only the server reads or writes it
revoke all on public.friend_push_counts from anon, authenticated;

-- Counts one push for each person and returns those who still had room today.
create function public.claim_friend_push(p_users uuid[]) returns setof uuid
language sql volatile security definer set search_path = public as $$
  insert into public.friend_push_counts as n (user_id, day, sent)
  select distinct u, (now() at time zone 'Asia/Jakarta')::date, 1 from unnest(p_users) u
  on conflict (user_id) do update
    set sent = case when n.day = excluded.day then n.sent + 1 else 1 end, day = excluded.day
    where n.day <> excluded.day or n.sent < 2
  returning n.user_id
$$;

-- The same targets as before, plus whose phone it is, so the limit can be counted per person.
drop function public.friend_push_targets(uuid, uuid);
create function public.friend_push_targets(sender uuid, session uuid)
returns table (user_id uuid, endpoint text, p256dh text, auth text, sender_name text)
language sql stable security definer set search_path = public as $$
  select s.user_id, s.endpoint, s.p256dh, s.auth, me.display_name
  from public.workout_sessions w
  join public.profiles me on me.user_id = sender and me.deleted_at is null and me.share_with_friends
  join public.notify_prefs mp on mp.user_id = sender and mp.tell_friends
  join public.friendships f on f.status = 'active' and f.deleted_at is null and sender in (f.user_a, f.user_b)
  join public.notify_prefs tp on tp.user_id = (case when f.user_a = sender then f.user_b else f.user_a end) and tp.hear_friends
  join public.push_subscriptions s on s.user_id = tp.user_id
  where w.id = session and w.user_id = sender and w.finished_at is null and w.deleted_at is null
    and w.started_at > now() - interval '2 hours'
$$;

drop function public.poke_push_targets(uuid, uuid);
create function public.poke_push_targets(sender uuid, poke uuid)
returns table (user_id uuid, endpoint text, p256dh text, auth text, sender_name text, line_id smallint)
language sql stable security definer set search_path = public as $$
  select s.user_id, s.endpoint, s.p256dh, s.auth, me.display_name, k.line_id
  from public.pokes k
  join public.profiles me on me.user_id = k.from_user and me.deleted_at is null
  join public.notify_prefs tp on tp.user_id = k.to_user and tp.hear_friends
  join public.push_subscriptions s on s.user_id = k.to_user
  where k.id = poke and k.from_user = sender and k.deleted_at is null
    and k.created_at > now() - interval '1 day'
    and public.are_friends(k.from_user, k.to_user)
$$;

-- A high five push: only to the receiver, only if they turned on hear_friends and are still friends.
-- `back`: the sender is answering a high five on their own workout.
create function public.high_five_push_targets(sender uuid, reaction uuid)
returns table (user_id uuid, endpoint text, p256dh text, auth text, sender_name text, back boolean)
language sql stable security definer set search_path = public as $$
  select s.user_id, s.endpoint, s.p256dh, s.auth, me.display_name,
    exists (select 1 from public.workout_sessions w where w.id = r.session_id and w.user_id = sender)
      or exists (select 1 from public.class_logs c where c.id = r.session_id and c.user_id = sender)
  from public.reactions r
  join public.profiles me on me.user_id = r.from_user and me.deleted_at is null
  join public.notify_prefs tp on tp.user_id = r.to_user and tp.hear_friends
  join public.push_subscriptions s on s.user_id = r.to_user
  where r.id = reaction and r.from_user = sender and r.emoji = '✋' and r.deleted_at is null
    and r.created_at > now() - interval '1 day'
    and public.are_friends(r.from_user, r.to_user)
$$;

-- ---------------------------------------------------------------------------
revoke execute on function public.friend_moves(), public.can_high_five_back(uuid, uuid, uuid), public.claim_friend_push(uuid[]),
  public.friend_push_targets(uuid, uuid), public.poke_push_targets(uuid, uuid), public.high_five_push_targets(uuid, uuid)
  from public, anon, authenticated;
grant execute on function public.friend_moves(), public.can_high_five_back(uuid, uuid, uuid) to authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.claim_friend_push(uuid[]), public.friend_push_targets(uuid, uuid),
      public.poke_push_targets(uuid, uuid), public.high_five_push_targets(uuid, uuid) to service_role;
  end if;
end $$;
