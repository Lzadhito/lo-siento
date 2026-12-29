-- FB-083 (openspec friends-main-draw, step 2): invite friends to train on a day. Fixed choices only, never free text.
-- One row per invited friend. Nobody reads the table: every way in or out is a function below, so someone invited
-- never learns who else was.
create table if not exists public.train_invites (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references auth.users(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('gym', 'walk', 'any')),
  day date not null, -- Asia/Jakarta
  part text not null check (part in ('morning', 'afternoon', 'evening')),
  answer text check (answer in ('in', 'next')),
  created_at timestamptz not null default now(),
  canceled_at timestamptz,
  check (from_user <> to_user)
);
create unique index if not exists train_invites_once on public.train_invites (from_user, to_user, day, part) where canceled_at is null;
create index if not exists train_invites_to on public.train_invites (to_user, day);
alter table public.train_invites enable row level security;
revoke all on public.train_invites from anon, authenticated;

-- Today to 7 days ahead, only to friends. The same day and part again changes nothing. At most 30 open at a time.
-- Returns the new invites, for their pushes.
create or replace function public.invite_to_train(p_users uuid[], p_kind text, p_day date, p_part text) returns setof uuid
language plpgsql volatile security definer set search_path = public as $$
declare today date := (now() at time zone 'Asia/Jakarta')::date;
begin
  if auth.uid() is null or p_day is null or p_day not between today and today + 7 or coalesce(cardinality(p_users), 0) not between 1 and 20 then
    raise exception 'invalid invite';
  end if;
  if (select count(*) from public.train_invites i where i.from_user = auth.uid() and i.day >= today and i.canceled_at is null) + cardinality(p_users) > 30 then
    raise exception 'too many invites';
  end if;
  return query
    insert into public.train_invites (from_user, to_user, kind, day, part)
    select auth.uid(), u, p_kind, p_day, p_part from (select distinct unnest(p_users) as u) x where public.are_friends(auth.uid(), u)
    on conflict do nothing
    returning id;
end $$;

-- "I'm in" can still become "Next time", until the day is over. True when something was saved.
create or replace function public.answer_train_invite(p_id uuid, p_answer text) returns boolean
language plpgsql volatile security definer set search_path = public as $$
begin
  update public.train_invites set answer = p_answer
  where id = p_id and to_user = auth.uid() and canceled_at is null and p_answer is not null
    and day >= (now() at time zone 'Asia/Jakarta')::date and public.are_friends(from_user, to_user);
  return found;
end $$;

create or replace function public.cancel_train_invite(p_id uuid) returns boolean
language plpgsql volatile security definer set search_path = public as $$
begin
  update public.train_invites set canceled_at = now() where id = p_id and from_user = auth.uid() and canceled_at is null;
  return found;
end $$;

-- What I sent and what I got, from today on, while still friends. `mine`: I sent it.
create or replace function public.my_train_invites()
returns table (id uuid, user_id uuid, mine boolean, kind text, day date, part text, answer text)
language sql stable security definer set search_path = public as $$
  select i.id, case when i.from_user = auth.uid() then i.to_user else i.from_user end, i.from_user = auth.uid(), i.kind, i.day, i.part, i.answer
  from public.train_invites i
  where auth.uid() in (i.from_user, i.to_user) and i.canceled_at is null
    and i.day >= (now() at time zone 'Asia/Jakarta')::date and public.are_friends(i.from_user, i.to_user)
  order by i.day, i.created_at
$$;

-- Pushes (server only). An invite goes to the friend, "I'm in" goes back; "Next time" waits quietly in the app.
create or replace function public.train_invite_push_targets(sender uuid, invite uuid)
returns table (user_id uuid, endpoint text, p256dh text, auth text, sender_name text, answered boolean)
language sql stable security definer set search_path = public as $$
  select s.user_id, s.endpoint, s.p256dh, s.auth, me.display_name, sender = i.to_user
  from public.train_invites i
  join public.profiles me on me.user_id = sender and me.deleted_at is null
  join public.notify_prefs tp on tp.user_id = (case when sender = i.from_user then i.to_user else i.from_user end) and tp.hear_friends
  join public.push_subscriptions s on s.user_id = tp.user_id
  where i.id = invite and i.canceled_at is null and i.day >= (now() at time zone 'Asia/Jakarta')::date
    and public.are_friends(i.from_user, i.to_user)
    and ((sender = i.from_user and i.answer is null) or (sender = i.to_user and i.answer = 'in'))
$$;

revoke execute on function public.invite_to_train(uuid[], text, date, text), public.answer_train_invite(uuid, text), public.cancel_train_invite(uuid),
  public.my_train_invites(), public.train_invite_push_targets(uuid, uuid) from public, anon, authenticated;
grant execute on function public.invite_to_train(uuid[], text, date, text), public.answer_train_invite(uuid, text), public.cancel_train_invite(uuid),
  public.my_train_invites() to authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.train_invite_push_targets(uuid, uuid) to service_role;
  end if;
end $$;
