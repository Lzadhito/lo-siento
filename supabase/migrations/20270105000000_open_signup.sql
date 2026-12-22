-- Open sign-up (openspec open-signup-login): any Google account can join, and every account is alone in its
-- own household, made here on the server. Nobody ever shares one (Dito's rule, 19 Dec).

-- ---------------------------------------------------------------------------
-- 1. The allowlist no longer gates sign-up. The table stays, unused.
-- The function is opened up first, so sign-up works even where dropping a trigger on auth.users isn't permitted.
create or replace function public.enforce_allowlist() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  return new;
end $$;
do $$ begin
  drop trigger if exists enforce_allowlist on auth.users;
exception when insufficient_privilege then
  raise notice 'enforce_allowlist trigger kept; its function now lets everyone in';
end $$;

-- ---------------------------------------------------------------------------
-- 2. One household per account. An upsert of an existing profile fires this BEFORE INSERT too, so it must
-- reuse the household that is already there instead of making a new one on every sync.
create or replace function public.set_household() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    new.household_id := old.household_id;
    new.user_id := old.user_id;
    return new;
  end if;
  select p.household_id into new.household_id from public.profiles p where p.user_id = new.user_id;
  if new.household_id is null then
    insert into public.households (name) values ('home') returning id into new.household_id;
  end if;
  return new;
end $$;

-- Existing profiles: the oldest one in a household keeps it, anyone else in it (or without one) gets their own.
alter table public.profiles disable trigger set_household;
do $$
declare
  p record;
  h uuid;
begin
  for p in
    select id from (
      select id, household_id, row_number() over (partition by household_id order by created_at, id) as n from public.profiles
    ) x where x.household_id is null or x.n > 1
  loop
    insert into public.households (name) values ('home') returning id into h;
    update public.profiles set household_id = h where id = p.id;
  end loop;
end $$;
alter table public.profiles enable trigger set_household;

-- The database itself refuses two accounts in one household.
create unique index profiles_one_per_household on public.profiles (household_id);

-- ---------------------------------------------------------------------------
-- 3. AI estimates: a limit per person and one for the whole app, checked together.
-- Only the Edge Function (service role) may count a call. If the app could, anyone could use up everyone's day.
create table public.ai_calls_total (
  day date primary key,
  count int not null default 0
);
alter table public.ai_calls_total enable row level security; -- no policies: clients see nothing
revoke all on public.ai_calls_total from anon, authenticated;

drop function public.use_ai_call(int);
create function public.use_ai_call(person uuid, daily_limit int, global_limit int) returns boolean
language plpgsql security definer set search_path = public as $$
declare today date := (now() at time zone 'Asia/Jakarta')::date;
begin
  insert into public.ai_calls_total (day) values (today) on conflict do nothing;
  update public.ai_calls_total set count = count + 1 where day = today and count < global_limit;
  if not found then return false; end if;
  insert into public.ai_calls (user_id, day) values (person, today) on conflict do nothing;
  update public.ai_calls set count = count + 1 where user_id = person and day = today and count < daily_limit;
  if not found then
    -- This person is out for today: give the call back to everyone else.
    update public.ai_calls_total set count = count - 1 where day = today;
    return false;
  end if;
  return true;
end $$;

-- ---------------------------------------------------------------------------
-- 4. Delete my account: every row about one person, in one transaction. Called only by the delete-account
-- Edge Function, which then removes the login itself.
create function public.delete_account_rows(person uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  t text;
  h uuid;
begin
  select household_id into h from public.profiles where user_id = person;
  delete from public.reactions where person in (from_user, to_user);
  delete from public.pokes where person in (from_user, to_user);
  delete from public.friendships where person in (user_a, user_b);
  delete from public.friend_invites where invited_by = person;
  foreach t in array array['workout_sessions','set_logs','exercise_settings','swaps','pain_checks','food_logs','my_foods',
    'body_metrics','checkins','rewards','doubts','week_plans','push_subscriptions','notify_prefs','ai_calls','profiles'] loop
    execute format('delete from public.%I where user_id = $1', t) using person;
  end loop;
  delete from public.allowed_emails a using auth.users u where u.id = person and lower(a.email) = lower(u.email);
  if h is not null and not exists (select 1 from public.allowed_emails a where a.household_id = h) then
    delete from public.gym_machines where household_id = h;
    delete from public.households where id = h;
  end if;
end $$;

revoke execute on function public.use_ai_call(uuid, int, int), public.delete_account_rows(uuid) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function public.use_ai_call(uuid, int, int), public.delete_account_rows(uuid) to service_role;
  end if;
end $$;
