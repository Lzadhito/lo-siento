-- FB-088: a real-life skill a person trains towards. Owner only: never the partner, never a friend (CLAUDE.md rule 1).
-- Friends can only see an unlocked skill, as an achievement in profiles.trophies, and only while progress is shared.
create table public.skill_quests (
  id uuid primary key, user_id uuid not null references auth.users(id),
  quest_id text not null check (char_length(quest_id) <= 40),
  started_at timestamptz not null,
  tests_passed smallint not null default 0 check (tests_passed between 0 and 20),
  unlocked_at timestamptz,
  used_days date[] not null default '{}' check (cardinality(used_days) <= 3700),
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
alter table public.skill_quests enable row level security;
create policy skill_quests_select on public.skill_quests for select using (user_id = auth.uid());
create policy skill_quests_insert on public.skill_quests for insert with check (user_id = auth.uid());
create policy skill_quests_update on public.skill_quests for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create index on public.skill_quests (user_id, updated_at);
create trigger keep_latest before update on public.skill_quests for each row execute function public.keep_latest();
revoke all on public.skill_quests from anon;
grant select, insert, update on public.skill_quests to authenticated;

-- "Delete my account" must take quests too. Same function as in 20270106000000_class_logs.sql with skill_quests added.
create or replace function public.delete_account_rows(person uuid) returns void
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
    'body_metrics','checkins','rewards','doubts','week_plans','class_logs','skill_quests','push_subscriptions','notify_prefs','ai_calls','profiles'] loop
    execute format('delete from public.%I where user_id = $1', t) using person;
  end loop;
  delete from public.allowed_emails a using auth.users u where u.id = person and lower(a.email) = lower(u.email);
  if h is not null and not exists (select 1 from public.allowed_emails a where a.household_id = h) then
    delete from public.gym_machines where household_id = h;
    delete from public.households where id = h;
  end if;
end $$;
