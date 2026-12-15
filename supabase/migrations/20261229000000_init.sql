-- Lo Siento: tables from docs/DATA_MODEL.md, privacy enforced here (CLAUDE.md rule 1).
-- Personal rows carry user_id (auth.uid() of the owner). Ids are made on the phone (UUID).
-- Nothing is ever hard-deleted by the app: deleted_at marks it (soft delete) so the delete can sync.

-- ---------------------------------------------------------------------------
-- Sign-up allowlist: only these Google accounts may create a user, and each is placed in a household.
-- Rows are added by hand in the dashboard (SQL editor). Clients can't read or write it.
create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.allowed_emails (
  email text primary key,
  household_id uuid not null references public.households(id)
);
alter table public.allowed_emails enable row level security; -- no policies: clients see nothing

create or replace function public.enforce_allowlist() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.allowed_emails a where lower(a.email) = lower(new.email)) then
    raise exception 'sign-up is closed for this email';
  end if;
  return new;
end $$;

create trigger enforce_allowlist before insert on auth.users
  for each row execute function public.enforce_allowlist();

-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key,
  user_id uuid not null unique references auth.users(id),
  household_id uuid references public.households(id),
  display_name text not null,
  sex text not null check (sex in ('M', 'F')),
  birth_year int not null,
  height_cm numeric not null,
  weight_kg numeric not null,
  activity_factor numeric not null,
  sessions_per_week int not null,
  tier text,
  is_pregnant_or_breastfeeding boolean not null default false,
  share_with_partner boolean not null default false, -- default hidden
  share_button boolean not null default false,
  who text,
  created_at timestamptz not null,
  updated_at timestamptz not null,
  deleted_at timestamptz
);

-- The household comes from the allowlist, never from the client.
create or replace function public.set_household() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    new.household_id := old.household_id;
    new.user_id := old.user_id;
  else
    select a.household_id into new.household_id
      from public.allowed_emails a join auth.users u on lower(u.email) = lower(a.email)
      where u.id = new.user_id;
  end if;
  return new;
end $$;
create trigger set_household before insert or update on public.profiles
  for each row execute function public.set_household();

-- Helpers. security definer so they can read profiles without tripping RLS recursion.
create or replace function public.my_household() returns uuid
language sql stable security definer set search_path = public as $$
  select household_id from public.profiles where user_id = auth.uid() and deleted_at is null limit 1
$$;

create or replace function public.same_household(other uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.user_id = other and p.deleted_at is null
      and p.household_id is not null and p.household_id = public.my_household()
  )
$$;

-- Owner always; partner only while the owner shares (share_with_partner, default false).
create or replace function public.can_read(owner uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select owner = auth.uid() or exists (
    select 1 from public.profiles p
    where p.user_id = owner and p.share_with_partner and p.deleted_at is null
      and p.household_id is not null and p.household_id = public.my_household()
  )
$$;

-- What a partner may know about the other person: name and whether they share. Nothing else.
create or replace function public.household_members()
returns table (user_id uuid, display_name text, share_with_partner boolean)
language sql stable security definer set search_path = public as $$
  select p.user_id, p.display_name, p.share_with_partner from public.profiles p
  where p.deleted_at is null and p.household_id is not null and p.household_id = public.my_household()
$$;

alter table public.profiles enable row level security;
create policy profiles_select on public.profiles for select using (user_id = auth.uid());
create policy profiles_insert on public.profiles for insert with check (user_id = auth.uid());
create policy profiles_update on public.profiles for update using (user_id = auth.uid()) with check (user_id = auth.uid());

alter table public.households enable row level security;
create policy households_select on public.households for select using (id = public.my_household());

-- ---------------------------------------------------------------------------
-- Personal tables: owner reads and writes; partner reads only while shared.
create table public.workout_sessions (
  id uuid primary key, user_id uuid not null references auth.users(id),
  template text not null, variant text not null, started_at timestamptz not null, finished_at timestamptz,
  soreness int, back_note text, low_energy boolean,
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
create table public.set_logs (
  id uuid primary key, user_id uuid not null references auth.users(id),
  session_id uuid not null, exercise_id text not null, pattern text, set_no int not null,
  weight_kg numeric, reps int not null, reps_in_reserve int,
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
create table public.exercise_settings (
  id uuid primary key, user_id uuid not null references auth.users(id),
  exercise_id text not null, current_weight_kg numeric, calibrated boolean not null, seat_note text, photo_path text,
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
create table public.swaps (
  id uuid primary key, user_id uuid not null references auth.users(id),
  session_id uuid, from_exercise text not null, to_exercise text not null,
  reason text not null check (reason in ('not_found', 'busy', 'pain', 'bored')), permanent boolean,
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
create table public.pain_checks (
  id uuid primary key, user_id uuid not null references auth.users(id),
  session_id uuid, area text not null, score int not null, sharp boolean not null, swelling boolean not null, unstable boolean not null,
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
create table public.food_logs (
  id uuid primary key, user_id uuid not null references auth.users(id),
  eaten_at timestamptz not null, text text not null, items jsonb, kcal numeric, protein_g numeric,
  source text not null check (source in ('saved', 'catalog', 'ai', 'manual')),
  status text not null check (status in ('ok', 'pending')), corrected boolean not null,
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
create table public.my_foods (
  id uuid primary key, user_id uuid not null references auth.users(id),
  name text not null, kcal numeric not null, protein_g numeric not null, use_count int not null,
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
create table public.body_metrics (
  id uuid primary key, user_id uuid not null references auth.users(id),
  date date not null, weight_kg numeric, waist_cm numeric,
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
create table public.checkins (
  id uuid primary key, user_id uuid not null references auth.users(id),
  date date not null, answers jsonb, photo_path text,
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);

do $$
declare t text;
begin
  foreach t in array array['workout_sessions','set_logs','exercise_settings','swaps','pain_checks','food_logs','my_foods','body_metrics','checkins'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select using (public.can_read(user_id))', t || '_select', t);
    execute format('create policy %I on public.%I for insert with check (user_id = auth.uid())', t || '_insert', t);
    execute format('create policy %I on public.%I for update using (user_id = auth.uid()) with check (user_id = auth.uid())', t || '_update', t);
    execute format('create index on public.%I (user_id, updated_at)', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Rewards: partner reads only the ones the owner shares.
create table public.rewards (
  id uuid primary key, user_id uuid not null references auth.users(id),
  milestone_type text not null, milestone_value int not null, text text not null,
  shared boolean not null default false, claimed_at timestamptz,
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
alter table public.rewards enable row level security;
create policy rewards_select on public.rewards for select using (user_id = auth.uid() or (shared and public.same_household(user_id)));
create policy rewards_insert on public.rewards for insert with check (user_id = auth.uid());
create policy rewards_update on public.rewards for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Gym machines: shared by the household.
create table public.gym_machines (
  id uuid primary key, household_id uuid not null references public.households(id),
  machine_id text not null, status text not null check (status in ('unknown', 'found', 'not_found_yet', 'absent')),
  miss_count int not null default 0, photo_path text,
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
alter table public.gym_machines enable row level security;
create policy gym_machines_select on public.gym_machines for select using (household_id = public.my_household());
create policy gym_machines_insert on public.gym_machines for insert with check (household_id = public.my_household());
create policy gym_machines_update on public.gym_machines for update using (household_id = public.my_household()) with check (household_id = public.my_household());

-- Doubts ("I'm unsure"): sending one deliberately shares it with the household partner, who may reply.
create table public.doubts (
  id uuid primary key, user_id uuid not null references auth.users(id),
  exercise_id text not null, question text not null, reply text, replied_at timestamptz,
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
alter table public.doubts enable row level security;
create policy doubts_select on public.doubts for select using (user_id = auth.uid() or public.same_household(user_id));
create policy doubts_insert on public.doubts for insert with check (user_id = auth.uid());
create policy doubts_update on public.doubts for update using (user_id = auth.uid() or public.same_household(user_id));

-- The partner may only fill in the reply.
create or replace function public.doubt_reply_only() returns trigger
language plpgsql as $$
begin
  if old.user_id <> auth.uid() and (
    new.user_id is distinct from old.user_id or new.exercise_id is distinct from old.exercise_id
    or new.question is distinct from old.question or new.deleted_at is distinct from old.deleted_at
  ) then
    raise exception 'only the reply can be changed';
  end if;
  return new;
end $$;
create trigger doubt_reply_only before update on public.doubts for each row execute function public.doubt_reply_only();

-- Reactions: only on a session the sender can see.
create table public.reactions (
  id uuid primary key, from_user uuid not null references auth.users(id), to_user uuid not null references auth.users(id),
  session_id uuid not null, emoji text not null,
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
alter table public.reactions enable row level security;
create policy reactions_select on public.reactions for select using (from_user = auth.uid() or to_user = auth.uid());
create policy reactions_insert on public.reactions for insert with check (
  from_user = auth.uid() and to_user <> auth.uid() and public.can_read(to_user)
  and exists (select 1 from public.workout_sessions s where s.id = session_id and s.user_id = to_user)
);
create policy reactions_update on public.reactions for update using (from_user = auth.uid()) with check (from_user = auth.uid());

-- ---------------------------------------------------------------------------
-- Conflicts: the latest updated_at wins (docs/ARCHITECTURE.md "Sync"). An older write arriving late is ignored.
create or replace function public.keep_latest() returns trigger
language plpgsql as $$
begin
  if new.updated_at < old.updated_at then return null; end if;
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['profiles','workout_sessions','set_logs','exercise_settings','swaps','pain_checks','food_logs','my_foods','body_metrics','checkins','rewards','gym_machines','doubts','reactions'] loop
    execute format('create trigger keep_latest before update on public.%I for each row execute function public.keep_latest()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Grants: signed-in users only, never anon. No DELETE: deletes are soft.
revoke all on all tables in schema public from anon;
grant select on public.households to authenticated;
grant select, insert, update on public.profiles, public.workout_sessions, public.set_logs, public.exercise_settings,
  public.swaps, public.pain_checks, public.food_logs, public.my_foods, public.body_metrics, public.checkins,
  public.rewards, public.gym_machines, public.doubts, public.reactions to authenticated;
grant execute on function public.household_members() to authenticated;
revoke execute on function public.household_members() from anon;
