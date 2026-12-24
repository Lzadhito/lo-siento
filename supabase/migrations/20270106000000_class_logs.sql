-- FB-026: a class (Muay Thai, yoga, ...) logged as a day's workout.
-- Same access as workout_sessions: only the owner writes; can_read lets a partner read only while sharing is on (default off).
-- Not in the friends feed.
create table public.class_logs (
  id uuid primary key, user_id uuid not null references auth.users(id),
  done_on date not null, done_at timestamptz not null,
  class_type text not null, custom_name text check (char_length(custom_name) <= 40),
  body_parts text[] not null check (cardinality(body_parts) > 0 and body_parts <@ array['legs','upper','core','full']),
  duration_min smallint not null check (duration_min between 10 and 240),
  effort text not null check (effort in ('easy', 'solid', 'hard')),
  note text check (char_length(note) <= 140),
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz
);
alter table public.class_logs enable row level security;
create policy class_logs_select on public.class_logs for select using (public.can_read(user_id));
create policy class_logs_insert on public.class_logs for insert with check (user_id = auth.uid());
create policy class_logs_update on public.class_logs for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create index on public.class_logs (user_id, updated_at);
create trigger keep_latest before update on public.class_logs for each row execute function public.keep_latest();
revoke all on public.class_logs from anon;
grant select, insert, update on public.class_logs to authenticated;

-- "Delete my account" must take classes too, or the login can't be removed. Same function as in
-- 20270105000000_open_signup.sql with class_logs added; replacing it keeps who may call it (service role only).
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
    'body_metrics','checkins','rewards','doubts','week_plans','class_logs','push_subscriptions','notify_prefs','ai_calls','profiles'] loop
    execute format('delete from public.%I where user_id = $1', t) using person;
  end loop;
  delete from public.allowed_emails a using auth.users u where u.id = person and lower(a.email) = lower(u.email);
  if h is not null and not exists (select 1 from public.allowed_emails a where a.household_id = h) then
    delete from public.gym_machines where household_id = h;
    delete from public.households where id = h;
  end if;
end $$;
