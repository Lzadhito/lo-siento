-- Friend accounts (F42, first slice): friends circle like Hevy. Everyone has their own account; nobody
-- shares a household. Friends only see a short, safe feed of finished sessions, and only while the owner
-- turned "Friends can see my sessions" on (default off, CLAUDE.md rule 1).
-- Friends never read raw personal tables: every friend read goes through a security-definer function
-- that returns fixed safe columns. can_read() is untouched, so set_logs, food, body etc. stay closed.

alter table public.profiles add column share_with_friends boolean not null default false;
alter table public.notify_prefs
  add column tell_friends boolean not null default false, -- send "I started a session" (also needs share_with_friends)
  add column hear_friends boolean not null default false; -- receive friends' "started a session" and pokes

-- ---------------------------------------------------------------------------
-- Friendships: one row per pair (user_a < user_b). Pending until the other side accepts.
-- Clients only read their own rows; every change goes through the functions below.
create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references auth.users(id),
  user_b uuid not null references auth.users(id),
  requested_by uuid not null references auth.users(id),
  status text not null default 'pending' check (status in ('pending', 'active')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  check (user_a < user_b),
  check (requested_by in (user_a, user_b))
);
create unique index friendships_pair on public.friendships (user_a, user_b) where deleted_at is null;
alter table public.friendships enable row level security;
create policy friendships_select on public.friendships for select using (auth.uid() in (user_a, user_b));

-- Invites by email. The inviter sees their own invites (the email they typed), nobody else does.
create table public.friend_invites (
  id uuid primary key default gen_random_uuid(),
  invited_by uuid not null references auth.users(id),
  email text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '14 days',
  deleted_at timestamptz
);
create unique index friend_invites_open on public.friend_invites (invited_by, email) where deleted_at is null;
alter table public.friend_invites enable row level security;
create policy friend_invites_select on public.friend_invites for select using (invited_by = auth.uid());

-- ---------------------------------------------------------------------------
create or replace function public.are_friends(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.friendships f
    where f.user_a = least(a, b) and f.user_b = greatest(a, b) and f.status = 'active' and f.deleted_at is null
  )
$$;

-- Whether `viewer` may see `session` of `owner` in the feed: active friends, owner shares, finished in the last 14 days.
create or replace function public.friend_can_see(viewer uuid, owner uuid, session uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select viewer <> owner and public.are_friends(viewer, owner) and exists (
    select 1 from public.profiles p join public.workout_sessions w on w.user_id = p.user_id
    where p.user_id = owner and p.share_with_friends and p.deleted_at is null
      and w.id = session and w.deleted_at is null and w.finished_at is not null
      and w.finished_at > now() - interval '14 days'
  )
$$;

-- Invite: same answer whether or not the email has an account, so it can't be used to look people up.
create or replace function public.invite_friend(p_email text) returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  mail text := lower(trim(p_email));
  target uuid;
begin
  if me is null then raise exception 'login required'; end if;
  if mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'invalid email'; end if;
  if exists (select 1 from auth.users u where u.id = me and lower(u.email) = mail) then return; end if;
  if (select count(*) from public.friend_invites i where i.invited_by = me and i.deleted_at is null and i.expires_at > now()) >= 20 then
    raise exception 'too many open invites';
  end if;
  update public.friend_invites set deleted_at = now() where invited_by = me and email = mail and deleted_at is null and expires_at <= now();
  insert into public.friend_invites (invited_by, email) values (me, mail) on conflict do nothing;
  select u.id into target from auth.users u where lower(u.email) = mail limit 1;
  if target is not null and exists (select 1 from public.profiles p where p.user_id = target and p.deleted_at is null) then
    insert into public.friendships (user_a, user_b, requested_by) values (least(me, target), greatest(me, target), me)
    on conflict do nothing;
  end if;
end $$;

-- Someone who was invited before they had an account gets the request when their profile is made.
create or replace function public.claim_friend_invites() returns trigger
language plpgsql security definer set search_path = public as $$
declare mail text;
begin
  select lower(u.email) into mail from auth.users u where u.id = new.user_id;
  if mail is null then return new; end if;
  insert into public.friendships (user_a, user_b, requested_by)
  select least(i.invited_by, new.user_id), greatest(i.invited_by, new.user_id), i.invited_by
  from public.friend_invites i
  where i.email = mail and i.deleted_at is null and i.expires_at > now() and i.invited_by <> new.user_id
  on conflict do nothing;
  return new;
end $$;
create trigger claim_friend_invites after insert on public.profiles
  for each row execute function public.claim_friend_invites();

-- Accept or decline a request sent to me. Declining is silent: the inviter just keeps seeing "Invited".
create or replace function public.respond_friend(p_id uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  f public.friendships;
begin
  select * into f from public.friendships
  where id = p_id and deleted_at is null and status = 'pending' and me in (user_a, user_b) and requested_by <> me;
  if not found then raise exception 'no such request'; end if;
  if p_accept then
    update public.friendships set status = 'active', updated_at = now() where id = p_id;
    update public.friend_invites i set deleted_at = now()
    from auth.users u where u.id = me and i.invited_by = f.requested_by and i.email = lower(u.email) and i.deleted_at is null;
  else
    update public.friendships set deleted_at = now(), updated_at = now() where id = p_id;
  end if;
end $$;

-- Either side can leave at any time. Access ends at once, both ways.
create or replace function public.unfriend(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.friendships set deleted_at = now(), updated_at = now()
  where id = p_id and deleted_at is null and auth.uid() in (user_a, user_b);
end $$;

-- Cancel my own invite, and the request it made if the other person hasn't answered yet.
create or replace function public.cancel_invite(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  mail text;
begin
  update public.friend_invites set deleted_at = now() where id = p_id and invited_by = me and deleted_at is null
  returning email into mail;
  if mail is null then return; end if;
  update public.friendships f set deleted_at = now(), updated_at = now()
  from auth.users u
  where lower(u.email) = mail and f.status = 'pending' and f.deleted_at is null and f.requested_by = me
    and f.user_a = least(me, u.id) and f.user_b = greatest(me, u.id);
end $$;

-- My friends and requests sent to me. Requests I sent are not listed here (the invite list shows them),
-- so the answer never tells me whether an email has an account.
create or replace function public.my_friends()
returns table (friendship_id uuid, user_id uuid, display_name text, status text, since timestamptz)
language sql stable security definer set search_path = public as $$
  select f.id, o.other, coalesce(p.display_name, 'Friend'), f.status, f.updated_at
  from public.friendships f
  cross join lateral (select case when f.user_a = auth.uid() then f.user_b else f.user_a end as other) o
  left join public.profiles p on p.user_id = o.other and p.deleted_at is null
  where auth.uid() in (f.user_a, f.user_b) and f.deleted_at is null
    and (f.status = 'active' or f.requested_by <> auth.uid())
$$;

-- The feed: safe facts only. No weights, set details, swaps, pain, food, body, or anything about a household.
create or replace function public.friend_feed()
returns table (session_id uuid, user_id uuid, display_name text, template text, variant text, finished_at timestamptz, exercises int, sets int)
language sql stable security definer set search_path = public as $$
  select w.id, w.user_id, p.display_name, w.template, w.variant, w.finished_at,
    (select count(distinct s.exercise_id)::int from public.set_logs s where s.session_id = w.id and s.deleted_at is null),
    (select count(*)::int from public.set_logs s where s.session_id = w.id and s.deleted_at is null)
  from public.workout_sessions w
  join public.profiles p on p.user_id = w.user_id and p.deleted_at is null and p.share_with_friends
  where public.are_friends(auth.uid(), w.user_id) and w.user_id <> auth.uid()
    and w.deleted_at is null and w.finished_at is not null and w.finished_at > now() - interval '14 days'
  order by w.finished_at desc
  limit 100
$$;

-- ---------------------------------------------------------------------------
-- Cheers: a partner's visible session (unchanged) or a friend's feed session.
drop policy reactions_insert on public.reactions;
create policy reactions_insert on public.reactions for insert with check (
  from_user = auth.uid() and to_user <> auth.uid()
  and (
    (public.can_read(to_user) and exists (select 1 from public.workout_sessions s where s.id = session_id and s.user_id = to_user))
    or public.friend_can_see(auth.uid(), to_user, session_id)
  )
);

-- Pokes: a fixed friendly line (by number, never free text), to an active friend, once per friend per day.
create table public.pokes (
  id uuid primary key,
  from_user uuid not null references auth.users(id),
  to_user uuid not null references auth.users(id),
  line_id smallint not null check (line_id between 0 and 19),
  day date not null, -- Asia/Jakarta day, set by the phone (pokes can be sent offline)
  created_at timestamptz not null,
  updated_at timestamptz not null,
  deleted_at timestamptz,
  check (from_user <> to_user)
);
create unique index pokes_once_a_day on public.pokes (from_user, to_user, day);
alter table public.pokes enable row level security;
create policy pokes_select on public.pokes for select using (auth.uid() in (from_user, to_user));
create policy pokes_insert on public.pokes for insert with check (
  from_user = auth.uid() and public.are_friends(from_user, to_user)
  and day between (now() at time zone 'Asia/Jakarta')::date - 7 and (now() at time zone 'Asia/Jakarta')::date
);
create policy pokes_update on public.pokes for update using (from_user = auth.uid()) with check (from_user = auth.uid());

-- A second poke the same day (say from a second phone) is quietly dropped instead of failing the whole sync.
create or replace function public.poke_once_a_day() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.pokes p where p.from_user = new.from_user and p.to_user = new.to_user and p.day = new.day and p.id <> new.id) then
    return null;
  end if;
  return new;
end $$;
create trigger poke_once_a_day before insert on public.pokes for each row execute function public.poke_once_a_day();
create trigger keep_latest before update on public.pokes for each row execute function public.keep_latest();

-- ---------------------------------------------------------------------------
-- Push targets (server only, like partner_push_targets).
-- "Friend is working out": sender shares with friends and turned on tell_friends; receiver is an active
-- friend who turned on hear_friends; the session is the sender's, unfinished, started in the last 2 hours.
create or replace function public.friend_push_targets(sender uuid, session uuid)
returns table (endpoint text, p256dh text, auth text, sender_name text)
language sql stable security definer set search_path = public as $$
  select s.endpoint, s.p256dh, s.auth, me.display_name
  from public.workout_sessions w
  join public.profiles me on me.user_id = sender and me.deleted_at is null and me.share_with_friends
  join public.notify_prefs mp on mp.user_id = sender and mp.tell_friends
  join public.friendships f on f.status = 'active' and f.deleted_at is null and sender in (f.user_a, f.user_b)
  join public.notify_prefs tp on tp.user_id = (case when f.user_a = sender then f.user_b else f.user_a end) and tp.hear_friends
  join public.push_subscriptions s on s.user_id = tp.user_id
  where w.id = session and w.user_id = sender and w.finished_at is null and w.deleted_at is null
    and w.started_at > now() - interval '2 hours'
$$;

-- A poke push: only to the receiver, only if they turned on hear_friends and are still friends.
create or replace function public.poke_push_targets(sender uuid, poke uuid)
returns table (endpoint text, p256dh text, auth text, sender_name text, line_id smallint)
language sql stable security definer set search_path = public as $$
  select s.endpoint, s.p256dh, s.auth, me.display_name, k.line_id
  from public.pokes k
  join public.profiles me on me.user_id = k.from_user and me.deleted_at is null
  join public.notify_prefs tp on tp.user_id = k.to_user and tp.hear_friends
  join public.push_subscriptions s on s.user_id = k.to_user
  where k.id = poke and k.from_user = sender and k.deleted_at is null
    and k.created_at > now() - interval '1 day'
    and public.are_friends(k.from_user, k.to_user)
$$;

-- ---------------------------------------------------------------------------
grant select on public.friendships, public.friend_invites to authenticated;
grant select, insert, update on public.pokes to authenticated;
revoke execute on function public.are_friends(uuid, uuid), public.friend_can_see(uuid, uuid, uuid),
  public.invite_friend(text), public.respond_friend(uuid, boolean), public.unfriend(uuid), public.cancel_invite(uuid),
  public.my_friends(), public.friend_feed(), public.claim_friend_invites(), public.poke_once_a_day(),
  public.friend_push_targets(uuid, uuid), public.poke_push_targets(uuid, uuid) from public, anon;
grant execute on function public.are_friends(uuid, uuid), public.friend_can_see(uuid, uuid, uuid),
  public.invite_friend(text), public.respond_friend(uuid, boolean), public.unfriend(uuid), public.cancel_invite(uuid),
  public.my_friends(), public.friend_feed() to authenticated;
revoke execute on function public.friend_push_targets(uuid, uuid), public.poke_push_targets(uuid, uuid) from authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.friend_push_targets(uuid, uuid), public.poke_push_targets(uuid, uuid) to service_role;
  end if;
end $$;
