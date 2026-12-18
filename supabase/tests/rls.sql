-- RLS tests (cp07). Run by scripts/test-rls.sh against a throwaway Postgres.
-- A = 'aaaaaaaa-...', B = 'bbbbbbbb-...' share a household; C is in another one.
\set ON_ERROR_STOP on
\set A '''aaaaaaaa-0000-0000-0000-000000000001'''
\set B '''bbbbbbbb-0000-0000-0000-000000000002'''
\set C '''cccccccc-0000-0000-0000-000000000003'''

insert into households (id, name) values ('11111111-0000-0000-0000-000000000001', 'home'), ('22222222-0000-0000-0000-000000000002', 'other');
insert into allowed_emails values ('a@example.com', '11111111-0000-0000-0000-000000000001'), ('b@example.com', '11111111-0000-0000-0000-000000000001'), ('c@example.com', '22222222-0000-0000-0000-000000000002');
insert into auth.users values (:A, 'a@example.com'), (:B, 'B@example.com'), (:C, 'c@example.com');

-- Sign-up allowlist.
do $$ begin
  insert into auth.users values ('dddddddd-0000-0000-0000-000000000004', 'stranger@example.com');
  raise exception 'FAIL: stranger signed up';
exception when others then
  if sqlerrm like 'FAIL%' then raise; end if;
end $$;

create or replace function pg_temp.as_user(u uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', u)::text, false);
  execute 'set role authenticated';
end $$;
create or replace function pg_temp.check(ok boolean, what text) returns void language plpgsql as $$
begin
  if not ok then raise exception 'FAIL: %', what; end if;
  raise notice 'ok: %', what;
end $$;

-- Each person creates their own profile; the household comes from the allowlist, not the client.
select pg_temp.as_user(:A);
insert into profiles (id, user_id, household_id, display_name, sex, birth_year, height_cm, weight_kg, activity_factor, sessions_per_week, created_at, updated_at)
values (gen_random_uuid(), :A, '22222222-0000-0000-0000-000000000002', 'Ann', 'F', 1993, 153, 65, 1.375, 2, now(), now());
select pg_temp.check((select household_id from profiles where user_id = :A) = '11111111-0000-0000-0000-000000000001', 'household set from allowlist, not from the client');
insert into workout_sessions (id, user_id, template, variant, started_at, finished_at, created_at, updated_at)
values ('a0000000-0000-0000-0000-000000000001', :A, 'A', 'full', now(), now(), now(), now());
insert into food_logs (id, user_id, eaten_at, text, kcal, source, status, corrected, created_at, updated_at)
values (gen_random_uuid(), :A, now(), 'nasi', 270, 'catalog', 'ok', false, now(), now());
insert into body_metrics (id, user_id, date, weight_kg, created_at, updated_at) values (gen_random_uuid(), :A, current_date, 65, now(), now());
insert into rewards (id, user_id, milestone_type, milestone_value, text, created_at, updated_at)
values (gen_random_uuid(), :A, 'weeks', 4, 'private reward', now(), now());
insert into week_plans (id, user_id, week, days, created_at, updated_at) values (gen_random_uuid(), :A, current_date, '{1,3}', now(), now());
reset role;

select pg_temp.as_user(:B);
insert into profiles (id, user_id, display_name, sex, birth_year, height_cm, weight_kg, activity_factor, sessions_per_week, created_at, updated_at)
values (gen_random_uuid(), :B, 'Bo', 'M', 1990, 167, 76, 1.375, 3, now(), now());
insert into workout_sessions (id, user_id, template, variant, started_at, finished_at, created_at, updated_at)
values ('b0000000-0000-0000-0000-000000000001', :B, 'A', 'full', now(), now(), now(), now());

-- Toggle off (default): B cannot read any of A's data.
select pg_temp.check((select count(*) from workout_sessions where user_id = :A) = 0, 'B cannot read A sessions while hidden');
select pg_temp.check((select count(*) from food_logs where user_id = :A) = 0, 'B cannot read A food while hidden');
select pg_temp.check((select count(*) from body_metrics where user_id = :A) = 0, 'B cannot read A body metrics while hidden');
select pg_temp.check((select count(*) from profiles where user_id = :A) = 0, 'B cannot read A profile row (weight, birth year)');
select pg_temp.check((select count(*) from rewards where user_id = :A) = 0, 'B cannot read A unshared reward');
select pg_temp.check((select display_name from household_members() where user_id = :A) = 'Ann', 'B sees only A name via household_members');

-- B cannot write as A.
do $$ begin
  insert into food_logs (id, user_id, eaten_at, text, source, status, corrected, created_at, updated_at)
  values (gen_random_uuid(), 'aaaaaaaa-0000-0000-0000-000000000001', now(), 'x', 'manual', 'pending', false, now(), now());
  raise exception 'FAIL: B wrote as A';
exception when others then if sqlerrm like 'FAIL%' then raise; end if; end $$;
update workout_sessions set soreness = 5 where user_id = :A;
reset role;
select pg_temp.check((select soreness from workout_sessions where user_id = :A) is null, 'B cannot update A rows');

-- Reactions need a visible session.
select pg_temp.as_user(:B);
do $$ begin
  insert into reactions (id, from_user, to_user, session_id, emoji, created_at, updated_at)
  values (gen_random_uuid(), 'bbbbbbbb-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', '👏', now(), now());
  raise exception 'FAIL: reaction on a hidden session';
exception when others then if sqlerrm like 'FAIL%' then raise; end if; end $$;
reset role;

-- A turns sharing on: B can read A's data, never write it.
select pg_temp.as_user(:A);
update profiles set share_with_partner = true, household_id = '22222222-0000-0000-0000-000000000002' where user_id = :A;
reset role;
select pg_temp.check((select household_id from profiles where user_id = :A) = '11111111-0000-0000-0000-000000000001', 'household cannot be changed by the client');
select pg_temp.as_user(:B);
select pg_temp.check((select count(*) from workout_sessions where user_id = :A) = 1, 'B reads A sessions while shared');
select pg_temp.check((select count(*) from food_logs where user_id = :A) = 1, 'B reads A food while shared');
select pg_temp.check((select count(*) from rewards where user_id = :A) = 0, 'unshared reward stays hidden even while sharing');
select pg_temp.check((select count(*) from week_plans where user_id = :A) = 0, 'week plan stays private even while sharing');
insert into reactions (id, from_user, to_user, session_id, emoji, created_at, updated_at)
values (gen_random_uuid(), :B, :A, 'a0000000-0000-0000-0000-000000000001', '👏', now(), now());
select pg_temp.check(true, 'B reacts to a visible session');
reset role;

-- Another household never sees anything, even while A shares.
select pg_temp.as_user(:C);
insert into profiles (id, user_id, display_name, sex, birth_year, height_cm, weight_kg, activity_factor, sessions_per_week, created_at, updated_at)
values (gen_random_uuid(), :C, 'Cy', 'M', 1985, 170, 70, 1.375, 3, now(), now());
select pg_temp.check((select count(*) from workout_sessions where user_id = :A) = 0, 'other household cannot read A while A shares');
select pg_temp.check((select count(*) from household_members() where user_id = :A) = 0, 'other household does not see A name');
reset role;

-- A turns sharing off again: hidden at once.
select pg_temp.as_user(:A);
update profiles set share_with_partner = false where user_id = :A;
reset role;
select pg_temp.as_user(:B);
select pg_temp.check((select count(*) from workout_sessions where user_id = :A) = 0, 'B cannot read A again after the toggle goes off');
reset role;

-- Doubts: the partner may reply, nothing else.
select pg_temp.as_user(:A);
insert into doubts (id, user_id, exercise_id, question, created_at, updated_at)
values ('d0000000-0000-0000-0000-000000000001', :A, 'leg_press', 'Is my back flat enough?', now(), now());
reset role;
select pg_temp.as_user(:B);
update doubts set reply = 'Looks good', replied_at = now() where id = 'd0000000-0000-0000-0000-000000000001';
do $$ begin
  update doubts set question = 'changed' where id = 'd0000000-0000-0000-0000-000000000001';
  raise exception 'FAIL: partner changed the question';
exception when others then if sqlerrm like 'FAIL%' then raise; end if; end $$;
reset role;
select pg_temp.check((select reply from doubts where id = 'd0000000-0000-0000-0000-000000000001') = 'Looks good', 'partner reply saved');

-- Shared machines: both in the household read and write; another household does not.
select pg_temp.as_user(:A);
insert into gym_machines (id, household_id, machine_id, status, created_at, updated_at)
values (gen_random_uuid(), '11111111-0000-0000-0000-000000000001', 'leg_press_machine', 'found', now(), now());
reset role;
select pg_temp.as_user(:B);
select pg_temp.check((select count(*) from gym_machines) = 1, 'household partner sees shared machine');
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from gym_machines) = 0, 'other household sees no machines');
reset role;

-- Latest updated_at wins: a late, older write is ignored.
select pg_temp.as_user(:A);
update gym_machines set status = 'absent', updated_at = now() - interval '1 day' where machine_id = 'leg_press_machine';
reset role;
select pg_temp.check((select status from gym_machines where machine_id = 'leg_press_machine') = 'found', 'older write does not overwrite a newer one');

-- Anon sees nothing.
set role anon;
do $$ begin
  perform count(*) from workout_sessions;
  raise exception 'FAIL: anon read sessions';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.check(true, 'anon has no access');

-- cp08: daily AI call limit, per person.
select pg_temp.as_user(:A);
select pg_temp.check(use_ai_call(2) and use_ai_call(2) and not use_ai_call(2), 'AI calls stop at the daily limit');
reset role;
select pg_temp.as_user(:B);
select pg_temp.check(use_ai_call(2), 'the limit is per person');
select pg_temp.check((select count(*) from ai_calls where user_id = :A) = 0, 'B cannot read A AI usage');
reset role;

-- FB-007 / FB-008: push notifications, opt-in on both sides, decided in the database.
select pg_temp.as_user(:A);
update profiles set share_with_partner = true where user_id = :A;
insert into notify_prefs (user_id, tell_partner) values (:A, true);
insert into workout_sessions (id, user_id, template, variant, started_at, created_at, updated_at)
values ('a0000000-0000-0000-0000-000000000002', :A, 'B', 'full', now(), now(), now());
insert into push_subscriptions (user_id, endpoint, p256dh, auth) values (:A, 'https://push.example/a', 'ka', 'aa');
reset role;
select pg_temp.as_user(:B);
insert into push_subscriptions (user_id, endpoint, p256dh, auth) values (:B, 'https://push.example/b', 'kb', 'ab');
insert into notify_prefs (user_id, hear_partner) values (:B, false);
select pg_temp.check((select count(*) from push_subscriptions) = 1, 'B sees only their own push subscription');
select pg_temp.check((select count(*) from notify_prefs where user_id = :A) = 0, 'B cannot read A notification settings');
do $$ begin
  perform * from partner_push_targets('aaaaaaaa-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002');
  raise exception 'FAIL: app called partner_push_targets';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform * from due_workout_reminders();
  raise exception 'FAIL: app called due_workout_reminders';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.check(true, 'the app cannot call the push target functions');

select pg_temp.check((select count(*) from partner_push_targets(:A, 'a0000000-0000-0000-0000-000000000002')) = 0, 'no partner push until the receiver opts in');
update notify_prefs set hear_partner = true where user_id = :B;
select pg_temp.check((select count(*) from partner_push_targets(:A, 'a0000000-0000-0000-0000-000000000002')) = 1, 'partner push once both opt in and A shares');
select pg_temp.check((select sender_name from partner_push_targets(:A, 'a0000000-0000-0000-0000-000000000002')) = 'Ann', 'push carries only the sender name');
select pg_temp.check((select count(*) from partner_push_targets(:A, 'a0000000-0000-0000-0000-000000000001')) = 0, 'no push for a finished session');
select pg_temp.check((select count(*) from partner_push_targets(:B, 'a0000000-0000-0000-0000-000000000002')) = 0, 'no push for someone else''s session');
update notify_prefs set tell_partner = false where user_id = :A;
select pg_temp.check((select count(*) from partner_push_targets(:A, 'a0000000-0000-0000-0000-000000000002')) = 0, 'no partner push when the sender turns it off');
update notify_prefs set tell_partner = true where user_id = :A;
update profiles set share_with_partner = false where user_id = :A;
select pg_temp.check((select count(*) from partner_push_targets(:A, 'a0000000-0000-0000-0000-000000000002')) = 0, 'no partner push while the sender does not share');

-- Reminders: only on planned days, at the chosen hour, when no session started that day.
insert into week_plans (id, user_id, week, days, created_at, updated_at)
select gen_random_uuid(), :B, (date_trunc('week', (now() at time zone 'Asia/Jakarta') + d * interval '1 week'))::date, '{0,1,2,3,4,5,6}', now(), now()
from generate_series(0, 1) d;
insert into notify_prefs (user_id, remind_workout, remind_hour) values (:C, true, 7);
-- Fixed check time: today 10:00 in Jakarta, so the test passes at any hour (remind_hour must be 5-21).
create function pg_temp.t0() returns timestamptz language sql stable as $$
  select (date_trunc('day', now() at time zone 'Asia/Jakarta') + interval '10 hours') at time zone 'Asia/Jakarta'
$$;
update notify_prefs set remind_workout = true, remind_hour = 10 where user_id = :B;
select pg_temp.check((select count(*) from due_workout_reminders(pg_temp.t0())) = 0, 'no reminder on a day a session already started');
select pg_temp.check((select count(*) from due_workout_reminders(pg_temp.t0() + interval '1 day')) = 1, 'reminder on a planned day at the chosen hour');
select pg_temp.check((select count(*) from due_workout_reminders(pg_temp.t0() + interval '1 day 1 hour')) = 0, 'no reminder at another hour');
update week_plans set days = '{}' where user_id = :B;
select pg_temp.check((select count(*) from due_workout_reminders(pg_temp.t0() + interval '1 day')) = 0, 'no reminder on a day not in the plan');
update notify_prefs set remind_workout = false where user_id = :B;
