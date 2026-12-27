-- FB-057 (openspec follow-friends): find people by name and follow them, instead of inviting by email.
-- A follow is a request. Once the other person accepts, the two are friends both ways, as before, so everything that
-- asks are_friends() keeps its rules. Unfollowing ends it for both.
-- Findable by any signed-in person: the name and the avatar, nothing else.

-- 'declined' is kept, so a rejected request can't be sent over and over. Only the server knows it: the requester
-- keeps seeing "Requested".
alter table public.friendships drop constraint friendships_status_check;
alter table public.friendships add constraint friendships_status_check check (status in ('pending', 'active', 'declined'));
-- The raw row would give a rejection away. The app only ever used my_friends().
drop policy friendships_select on public.friendships;
revoke select on public.friendships from authenticated;

create function public.find_people(p_query text)
returns table (user_id uuid, display_name text, avatar text)
language sql stable security definer set search_path = public as $$
  with q as (select lower(trim(p_query)) as t)
  select p.user_id, p.display_name, p.avatar
  from public.profiles p, q
  where auth.uid() is not null and p.user_id <> auth.uid() and p.deleted_at is null
    and length(q.t) >= 2 and position(q.t in lower(p.display_name)) > 0
  order by starts_with(lower(p.display_name), q.t) desc, lower(p.display_name), p.user_id
  limit 20
$$;

create function public.follow_user(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  f public.friendships;
begin
  if me is null then raise exception 'login required'; end if;
  if p_user = me or not exists (select 1 from public.profiles p where p.user_id = p_user and p.deleted_at is null) then
    raise exception 'no such person';
  end if;
  select * into f from public.friendships
  where user_a = least(me, p_user) and user_b = greatest(me, p_user) and deleted_at is null for update;
  if found then
    -- They asked first (also when I rejected it earlier): now both want it.
    if f.requested_by <> me and f.status <> 'active' then
      update public.friendships set status = 'active', updated_at = now() where id = f.id;
    end if;
    return;
  end if;
  -- Rejected in the last 30 days and taken back since: show "Requested" again, without asking them again.
  update public.friendships set deleted_at = null
  where id = (
    select x.id from public.friendships x
    where x.user_a = least(me, p_user) and x.user_b = greatest(me, p_user) and x.requested_by = me
      and x.status = 'declined' and x.updated_at > now() - interval '30 days'
    order by x.updated_at desc limit 1
  );
  if found then return; end if;
  if (select count(*) from public.friendships x where x.requested_by = me and x.status = 'pending' and x.deleted_at is null) >= 50 then
    raise exception 'too many open requests';
  end if;
  insert into public.friendships (user_a, user_b, requested_by) values (least(me, p_user), greatest(me, p_user), me)
  on conflict do nothing;
end $$;

-- As before, but a rejection is remembered.
create or replace function public.respond_friend(p_id uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  f public.friendships;
begin
  select * into f from public.friendships
  where id = p_id and deleted_at is null and status = 'pending' and me in (user_a, user_b) and requested_by <> me;
  if not found then raise exception 'no such request'; end if;
  update public.friendships set status = case when p_accept then 'active' else 'declined' end, updated_at = now() where id = p_id;
  if p_accept then
    update public.friend_invites i set deleted_at = now()
    from auth.users u where u.id = me and i.invited_by = f.requested_by and i.email = lower(u.email) and i.deleted_at is null;
  end if;
end $$;

-- Now also the requests I sent, as 'requested'. A rejected one looks the same, down to its date.
create or replace function public.my_friends()
returns table (friendship_id uuid, user_id uuid, display_name text, status text, since timestamptz, avatar text)
language sql stable security definer set search_path = public as $$
  select f.id, o.other, coalesce(p.display_name, 'Friend'),
    case when f.status <> 'active' and f.requested_by = auth.uid() then 'requested' else f.status end,
    case when f.status = 'active' then f.updated_at else f.created_at end,
    p.avatar
  from public.friendships f
  cross join lateral (select case when f.user_a = auth.uid() then f.user_b else f.user_a end as other) o
  left join public.profiles p on p.user_id = o.other and p.deleted_at is null
  where auth.uid() in (f.user_a, f.user_b) and f.deleted_at is null
    and (f.status in ('active', 'pending') or f.requested_by = auth.uid())
$$;

-- Invites by email are over. With sent requests now listed by name, they would tell whose email it is.
-- Invites that are already open still reach the person when they join, until they expire.
revoke execute on function public.invite_friend(text) from authenticated;

revoke execute on function public.find_people(text), public.follow_user(uuid) from public, anon;
grant execute on function public.find_people(text), public.follow_user(uuid) to authenticated;
