-- RLS tests (cp07). Run by scripts/test-rls.sh against a throwaway Postgres.
-- Every account gets its own household. A = 'aaaaaaaa-...' and B = 'bbbbbbbb-...' are then put in one by force,
-- to keep testing the old partner rules that are still in the schema. C is on their own.
\set ON_ERROR_STOP on
\set A '''aaaaaaaa-0000-0000-0000-000000000001'''
\set B '''bbbbbbbb-0000-0000-0000-000000000002'''
\set C '''cccccccc-0000-0000-0000-000000000003'''

-- Open sign-up: nobody is on a list, anyone may join.
insert into auth.users values (:A, 'a@example.com'), (:B, 'B@example.com'), (:C, 'c@example.com');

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

-- Each person creates their own profile; the household is made by the server, not the client.
insert into households (id, name) values ('22222222-0000-0000-0000-000000000002', 'other');
select pg_temp.as_user(:A);
insert into profiles (id, user_id, household_id, display_name, sex, birth_year, height_cm, weight_kg, activity_factor, sessions_per_week, created_at, updated_at)
values (gen_random_uuid(), :A, '22222222-0000-0000-0000-000000000002', 'Ann', 'F', 1993, 153, 65, 1.375, 2, now(), now());
select pg_temp.check((select household_id from profiles where user_id = :A) <> '22222222-0000-0000-0000-000000000002', 'a household sent by the client is ignored');
insert into workout_sessions (id, user_id, template, variant, started_at, finished_at, created_at, updated_at)
values ('a0000000-0000-0000-0000-000000000001', :A, 'A', 'full', now(), now(), now(), now());
insert into food_logs (id, user_id, eaten_at, text, kcal, source, status, corrected, created_at, updated_at)
values (gen_random_uuid(), :A, now(), 'nasi', 270, 'catalog', 'ok', false, now(), now());
insert into body_metrics (id, user_id, date, weight_kg, created_at, updated_at) values (gen_random_uuid(), :A, current_date, 65, now(), now());
insert into rewards (id, user_id, milestone_type, milestone_value, text, created_at, updated_at)
values (gen_random_uuid(), :A, 'weeks', 4, 'private reward', now(), now());
insert into class_logs (id, user_id, done_on, done_at, class_type, body_parts, duration_min, effort, created_at, updated_at)
values (gen_random_uuid(), :A, current_date, now(), 'muay_thai', '{full}', 60, 'hard', now(), now());
insert into week_plans (id, user_id, week, days, created_at, updated_at) values (gen_random_uuid(), :A, current_date, '{1,3}', now(), now());
reset role;

select pg_temp.as_user(:B);
insert into profiles (id, user_id, display_name, sex, birth_year, height_cm, weight_kg, activity_factor, sessions_per_week, created_at, updated_at)
values (gen_random_uuid(), :B, 'Bo', 'M', 1990, 167, 76, 1.375, 3, now(), now());
reset role;
select pg_temp.check((select count(distinct household_id) from profiles) = 2, 'two new accounts get two households');
select pg_temp.as_user(:B);
select pg_temp.check((select count(*) from household_members()) = 1 and (select count(*) from households) = 1, 'a new account is alone in its household');
-- The app upserts the profile on every change. That must not make a new household each time.
insert into profiles (id, user_id, display_name, sex, birth_year, height_cm, weight_kg, activity_factor, sessions_per_week, created_at, updated_at)
select id, user_id, 'Bo', sex, birth_year, height_cm, weight_kg, activity_factor, sessions_per_week, created_at, now() from profiles where user_id = :B
on conflict (id) do update set display_name = excluded.display_name, updated_at = excluded.updated_at, household_id = excluded.household_id;
reset role;
select pg_temp.check((select count(*) from households) = 3, 'an upsert keeps the same household and makes no new one');
do $$ begin
  alter table profiles disable trigger set_household;
  update profiles set household_id = (select household_id from profiles where user_id = 'aaaaaaaa-0000-0000-0000-000000000001')
  where user_id = 'bbbbbbbb-0000-0000-0000-000000000002';
  raise exception 'FAIL: two accounts in one household';
exception when unique_violation then null; end $$;
select pg_temp.check(true, 'the database refuses two accounts in one household');

-- From here on, A and B share a household by force: the old partner rules must still hold.
drop index profiles_one_per_household;
insert into households (id, name) values ('11111111-0000-0000-0000-000000000001', 'home');
alter table profiles disable trigger set_household;
update profiles set household_id = '11111111-0000-0000-0000-000000000001' where user_id in (:A, :B);
alter table profiles enable trigger set_household;
select pg_temp.as_user(:B);
insert into workout_sessions (id, user_id, template, variant, started_at, finished_at, created_at, updated_at)
values ('b0000000-0000-0000-0000-000000000001', :B, 'A', 'full', now(), now(), now(), now());

-- Toggle off (default): B cannot read any of A's data.
select pg_temp.check((select count(*) from workout_sessions where user_id = :A) = 0, 'B cannot read A sessions while hidden');
select pg_temp.check((select count(*) from food_logs where user_id = :A) = 0, 'B cannot read A food while hidden');
select pg_temp.check((select count(*) from class_logs where user_id = :A) = 0, 'B cannot read A classes while hidden');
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
update class_logs set effort = 'easy' where user_id = :A;
do $$ begin
  insert into class_logs (id, user_id, done_on, done_at, class_type, body_parts, duration_min, effort, created_at, updated_at)
  values (gen_random_uuid(), 'aaaaaaaa-0000-0000-0000-000000000001', current_date, now(), 'yoga', '{core}', 60, 'easy', now(), now());
  raise exception 'FAIL: B logged a class as A';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.check((select effort from class_logs where user_id = :A) = 'hard', 'B cannot update A classes');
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
select pg_temp.check((select count(*) from class_logs where user_id = :A) = 1, 'B reads A classes while shared');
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
select pg_temp.check((select count(*) from class_logs where user_id = :A) = 0, 'other household cannot read A classes while A shares');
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

-- AI call limits: per person and for the whole app, counted only by the server.
select pg_temp.as_user(:A);
do $$ begin
  perform use_ai_call('aaaaaaaa-0000-0000-0000-000000000001', 1000, 1000);
  raise exception 'FAIL: app called use_ai_call';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform count(*) from ai_calls_total;
  raise exception 'FAIL: app read the app-wide counter';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.check(use_ai_call(:A, 2, 3), 'first AI call');
select pg_temp.check(use_ai_call(:A, 2, 3), 'second AI call');
select pg_temp.check(not use_ai_call(:A, 2, 3), 'AI calls stop at the daily limit per person');
select pg_temp.check((select count from ai_calls_total) = 2, 'a refused call does not use up the app-wide limit');
select pg_temp.check(use_ai_call(:B, 2, 3), 'the first limit is per person');
select pg_temp.check(not use_ai_call(:B, 2, 3), 'AI calls stop for everyone at the app-wide limit');
select pg_temp.check((select count from ai_calls where user_id = :B) = 1, 'an app-wide refusal does not use up the personal limit');
select pg_temp.as_user(:B);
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
delete from week_plans where user_id = :B and week > (now() at time zone 'Asia/Jakarta')::date;
select pg_temp.check((select count(*) from due_workout_reminders(pg_temp.t0() + interval '7 days')) = 1, 'picked days repeat the next week');
update week_plans set days = '{}' where user_id = :B;
select pg_temp.check((select count(*) from due_workout_reminders(pg_temp.t0() + interval '1 day')) = 0, 'no reminder on a day not in the plan');
update notify_prefs set remind_workout = false where user_id = :B;

-- ---------------------------------------------------------------------------
-- Friends (F42): A and C become friends. C is in another household and never learns anything about B.
\set D '''dddddddd-0000-0000-0000-000000000005'''
select pg_temp.as_user(:A);
insert into set_logs (id, user_id, session_id, exercise_id, set_no, weight_kg, reps, created_at, updated_at) values
  (gen_random_uuid(), :A, 'a0000000-0000-0000-0000-000000000001', 'leg_press', 1, 40, 10, now(), now()),
  (gen_random_uuid(), :A, 'a0000000-0000-0000-0000-000000000001', 'leg_press', 2, 40, 10, now(), now()),
  (gen_random_uuid(), :A, 'a0000000-0000-0000-0000-000000000001', 'chest_press', 1, 20, 10, now(), now());
select pg_temp.check((select count(*) from find_people('c')) = 0, 'one letter finds nobody');
select pg_temp.check((select count(*) from find_people('  ')) = 0 and (select count(*) from find_people('%%')) = 0, 'no way to list everyone');
select pg_temp.check((select user_id from find_people(' CY ')) = :C, 'A finds C by name');
select pg_temp.check((select count(*) from find_people('ann')) = 0, 'I am not in my own search');
do $$ begin
  perform invite_friend('c@example.com');
  raise exception 'FAIL: invites by email still work';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform follow_user(auth.uid());
  raise exception 'FAIL: followed myself';
exception when raise_exception then
  if sqlerrm like 'FAIL%' then raise; end if;
end $$;
select follow_user(:C);
select follow_user(:C);
select pg_temp.check((select status from my_friends()) = 'requested', 'A sees the request A sent, once');
select pg_temp.check((select count(*) from friend_feed()) = 0 and friend_progress(:C) is null, 'following shows nothing before it is accepted');
do $$ begin
  perform * from friendships;
  raise exception 'FAIL: the app read friendships directly';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform respond_friend((select friendship_id from my_friends()), true);
  raise exception 'FAIL: accepted my own request';
exception when raise_exception then
  if sqlerrm like 'FAIL%' then raise; end if;
end $$;
reset role;

select pg_temp.as_user(:C);
select pg_temp.check((select display_name from my_friends() where status = 'pending') = 'Ann', 'C sees the request from A');
select pg_temp.check((select count(*) from friend_feed()) = 0, 'nothing in the feed while the request is pending');
do $$ begin
  insert into friendships (user_a, user_b, requested_by) values ('aaaaaaaa-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000003', 'cccccccc-0000-0000-0000-000000000003');
  raise exception 'FAIL: client wrote a friendship directly';
exception when insufficient_privilege then null; end $$;
select respond_friend((select friendship_id from my_friends()), true);
select pg_temp.check((select status from my_friends()) = 'active', 'C accepted: friends');
select pg_temp.check((select count(*) from friend_feed()) = 0, 'A shares nothing with friends by default');
reset role;

select pg_temp.as_user(:A);
select pg_temp.check((select display_name from my_friends() where status = 'active') = 'Cy', 'A sees C as a friend');
select pg_temp.check((select avatar from my_friends() where user_id = :C) is null, 'no avatar picked: none shown');
update profiles set avatar = 'fox' where user_id = :A;
do $$ begin
  update profiles set avatar = 'https://example.com/me.png' where user_id = auth.uid();
  raise exception 'FAIL: an avatar that is not an id was saved';
exception when check_violation then null; end $$;
update profiles set workout_package = 'functional' where user_id = :A;
do $$ begin
  update profiles set workout_package = 'Any free text' where user_id = auth.uid();
  raise exception 'FAIL: a workout package that is not an id was saved';
exception when check_violation then null; end $$;
update profiles set custom_plan = '{"days":[["leg_press","chest_press"]]}' where user_id = :A;
do $$ begin
  update profiles set custom_plan = '{"days":"Any free text"}' where user_id = auth.uid();
  raise exception 'FAIL: a custom plan without a list of days was saved';
exception when check_violation then null; end $$;
update profiles set side_quests = '{workout,padel,muay_thai}' where user_id = :A;
do $$ begin
  update profiles set side_quests = '{padel,"Any free text"}' where user_id = auth.uid();
  raise exception 'FAIL: a side quest that is not an id was saved';
exception when check_violation then null; end $$;
do $$ begin
  update profiles set side_quests = '{}' where user_id = auth.uid();
  raise exception 'FAIL: an empty list of side quests was saved';
exception when check_violation then null; end $$;
update profiles set share_with_friends = true where user_id = :A;
reset role;

select pg_temp.as_user(:C);
select pg_temp.check((select count(side_quests) from profiles where user_id = :A) = 0, 'friend cannot read side quests');
select pg_temp.check((select avatar from my_friends() where user_id = :A) = 'fox', 'C sees the avatar A picked');
select pg_temp.check((select count(*) from friend_feed()) = 1, 'C sees only A finished session in the feed');
select pg_temp.check((select exercises from friend_feed()) = 2 and (select sets from friend_feed()) = 3, 'feed counts exercises and sets');
select pg_temp.check((select count(*) from workout_sessions where user_id = :A) = 0, 'friend cannot read raw sessions');
select pg_temp.check((select count(*) from class_logs where user_id = :A) = 0, 'friend cannot read classes');
select pg_temp.check((select count(*) from set_logs where user_id = :A) = 0, 'friend cannot read set logs (weights)');
select pg_temp.check((select count(*) from food_logs where user_id = :A) = 0, 'friend cannot read food');
select pg_temp.check((select count(*) from body_metrics where user_id = :A) = 0, 'friend cannot read body metrics');
select pg_temp.check((select count(*) from profiles where user_id = :A) = 0, 'friend cannot read the profile row');
select pg_temp.check((select count(*) from profiles where user_id = :B) = 0, 'friend cannot read the partner profile');
select pg_temp.check((select count(*) from household_members() where user_id in (:A, :B)) = 0, 'friend does not learn the household');
select pg_temp.check((select count(*) from friend_feed() where user_id = :B) = 0, 'partner of a friend is never in the feed');

-- FB-053: progress on a friend's profile. A shares sessions here, which must not open progress.
select pg_temp.check(friend_progress(:A) = '{"display_name": "Ann", "shared": false}'::jsonb, 'sharing sessions does not share progress');
select pg_temp.check(friend_progress(:B) is null, 'no progress from someone who is not a friend');
select pg_temp.check(friend_progress(:C) is null, 'friend_progress is not for yourself');
reset role;
select pg_temp.as_user(:A);
update profiles set share_body_weight = true where user_id = :A;
reset role;
select pg_temp.as_user(:C);
select pg_temp.check(not (friend_progress(:A) ? 'body'), 'body weight alone shares nothing');
reset role;
select pg_temp.as_user(:A);
update profiles set share_progress = true, share_body_weight = false where user_id = :A;
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((friend_progress(:A) ->> 'shared')::boolean and jsonb_array_length(friend_progress(:A) -> 'lifts') = 2, 'progress shared: one row per exercise and day');
select pg_temp.check(friend_progress(:A) -> 'body' = 'null'::jsonb, 'body weight stays hidden until its own switch is on');
select pg_temp.check((select array_agg(k order by k) from jsonb_object_keys(friend_progress(:A)) k) = '{body,display_name,level_sets,lifts,shared,trophies,workouts}', 'progress has only the safe parts');
select pg_temp.check((friend_progress(:A) ->> 'workouts')::int = 2, 'workouts count finished sessions with sets, and classes');
reset role;
select pg_temp.as_user(:B);
select pg_temp.check(friend_progress(:A) is null, 'the old household partner is not a friend: no progress');
reset role;
select pg_temp.as_user(:A);
update profiles set share_body_weight = true where user_id = :A;
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((friend_progress(:A) -> 'body' -> 0 ->> 'kg')::numeric = 65, 'body weight once its switch is on');
select pg_temp.check((select count(*) from body_metrics where user_id = :A) = 0, 'the raw body rows stay closed');

insert into reactions (id, from_user, to_user, session_id, emoji, created_at, updated_at)
values (gen_random_uuid(), :C, :A, 'a0000000-0000-0000-0000-000000000001', '💪', now(), now());
select pg_temp.check(true, 'friend can cheer a feed session');
do $$ begin
  insert into reactions (id, from_user, to_user, session_id, emoji, created_at, updated_at)
  values (gen_random_uuid(), 'cccccccc-0000-0000-0000-000000000003', 'bbbbbbbb-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', '💪', now(), now());
  raise exception 'FAIL: cheered a non-friend';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into reactions (id, from_user, to_user, session_id, emoji, created_at, updated_at)
  values (gen_random_uuid(), 'cccccccc-0000-0000-0000-000000000003', 'aaaaaaaa-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', '💪', now(), now());
  raise exception 'FAIL: cheered an unfinished session';
exception when insufficient_privilege then null; end $$;

insert into pokes (id, from_user, to_user, line_id, day, created_at, updated_at)
values ('e0000000-0000-0000-0000-000000000001', :C, :A, 1, (now() at time zone 'Asia/Jakarta')::date, now(), now());
insert into pokes (id, from_user, to_user, line_id, day, created_at, updated_at)
values ('e0000000-0000-0000-0000-000000000002', :C, :A, 2, (now() at time zone 'Asia/Jakarta')::date, now(), now());
select pg_temp.check((select count(*) from pokes) = 1, 'second poke the same day is dropped');
do $$ begin
  insert into pokes (id, from_user, to_user, line_id, day, created_at, updated_at)
  values (gen_random_uuid(), 'cccccccc-0000-0000-0000-000000000003', 'bbbbbbbb-0000-0000-0000-000000000002', 1, (now() at time zone 'Asia/Jakarta')::date, now(), now());
  raise exception 'FAIL: poked a non-friend';
exception when insufficient_privilege then null; end $$;
insert into push_subscriptions (user_id, endpoint, p256dh, auth) values (:C, 'https://push.example/c', 'kc', 'ac');
insert into notify_prefs (user_id, hear_friends) values (:C, true) on conflict (user_id) do update set hear_friends = true;
do $$ begin
  perform * from friend_push_targets('aaaaaaaa-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002');
  raise exception 'FAIL: app called friend_push_targets';
exception when insufficient_privilege then null; end $$;
reset role;

select pg_temp.as_user(:B);
select pg_temp.check((select count(*) from pokes) = 0, 'others cannot read pokes');
select pg_temp.check((select count(*) from friend_feed()) = 0, 'partner is not a friend, sees no feed');
reset role;

-- Push: both sides opt in, the sender shares with friends.
select pg_temp.check((select count(*) from friend_push_targets(:A, 'a0000000-0000-0000-0000-000000000002')) = 0, 'no friend push until the sender opts in');
update notify_prefs set tell_friends = true where user_id = :A;
select pg_temp.check((select count(*) from friend_push_targets(:A, 'a0000000-0000-0000-0000-000000000002')) = 1, 'friend push once both opt in');
select pg_temp.check((select sender_name from friend_push_targets(:A, 'a0000000-0000-0000-0000-000000000002')) = 'Ann', 'friend push carries only the name');
select pg_temp.check((select count(*) from poke_push_targets(:C, 'e0000000-0000-0000-0000-000000000001')) = 0, 'no poke push when the receiver has hear_friends off');
insert into notify_prefs (user_id, hear_friends) values (:A, true) on conflict (user_id) do update set hear_friends = true;
select pg_temp.check((select count(*) from poke_push_targets(:C, 'e0000000-0000-0000-0000-000000000001')) = 1, 'poke push when the receiver opted in');
select pg_temp.check((select count(*) from poke_push_targets(:A, 'e0000000-0000-0000-0000-000000000001')) = 0, 'poke push only for the sender of the poke');

-- High fives (FB-049). A has shared sessions since before the question about classes, and logs a class and a walk.
select pg_temp.as_user(:A);
insert into class_logs (id, user_id, done_on, done_at, class_type, custom_name, body_parts, duration_min, effort, note, created_at, updated_at) values
  ('ac000000-0000-0000-0000-000000000001', :A, current_date, now(), 'other', 'Rehab with Dr. X', '{core}', 20, 'hard', 'sore', now(), now()),
  ('ac000000-0000-0000-0000-000000000002', :A, current_date, now(), 'walk', null, '{legs}', 15, 'easy', null, now(), now());
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from friend_moves()) = 0, 'classes stay hidden from friends until the owner says yes');
do $$ begin
  insert into reactions (id, from_user, to_user, session_id, emoji, created_at, updated_at)
  values (gen_random_uuid(), 'cccccccc-0000-0000-0000-000000000003', 'aaaaaaaa-0000-0000-0000-000000000001', 'ac000000-0000-0000-0000-000000000002', '✋', now(), now());
  raise exception 'FAIL: cheered a hidden walk';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.as_user(:A);
update profiles set share_classes_with_friends = true where user_id = :A;
select pg_temp.check((select count(*) from friend_moves()) = 0, 'my own classes are not in my feed');
do $$ begin
  insert into reactions (id, from_user, to_user, session_id, emoji, created_at, updated_at)
  values (gen_random_uuid(), 'aaaaaaaa-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000003', 'ac000000-0000-0000-0000-000000000002', '✋', now(), now());
  raise exception 'FAIL: high five back to someone who never sent one';
exception when insufficient_privilege then null; end $$;
do $$ begin
  insert into reactions (id, from_user, to_user, session_id, emoji, created_at, updated_at)
  values (gen_random_uuid(), 'aaaaaaaa-0000-0000-0000-000000000001', 'cccccccc-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', '✋', now(), now());
  raise exception 'FAIL: high five back to a cheer that was not a high five';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((select array_agg(distinct kind order by kind) from friend_moves()) = array['class', 'walk'], 'a friend sees the kind, never the class name');
select pg_temp.check((select count(*) from class_logs where user_id = :A) = 0, 'friend still cannot read the classes themselves');
insert into reactions (id, from_user, to_user, session_id, emoji, created_at, updated_at)
values ('f5000000-0000-0000-0000-000000000001', :C, :A, 'ac000000-0000-0000-0000-000000000002', '✋', now(), now());
update reactions set to_user = :B, session_id = 'b0000000-0000-0000-0000-000000000001' where id = 'f5000000-0000-0000-0000-000000000001';
select pg_temp.check((select to_user from reactions where id = 'f5000000-0000-0000-0000-000000000001') = :A, 'a cheer cannot be moved to someone else');
do $$ begin
  perform * from high_five_push_targets('cccccccc-0000-0000-0000-000000000003', 'f5000000-0000-0000-0000-000000000001');
  raise exception 'FAIL: app called high_five_push_targets';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform * from claim_friend_push(array['cccccccc-0000-0000-0000-000000000003'::uuid]);
  raise exception 'FAIL: app called claim_friend_push';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform * from friend_push_counts;
  raise exception 'FAIL: app read the push counts';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.as_user(:B);
select pg_temp.check((select count(*) from friend_moves()) = 0, 'partner is not a friend, sees no classes there');
do $$ begin
  insert into reactions (id, from_user, to_user, session_id, emoji, created_at, updated_at)
  values (gen_random_uuid(), 'bbbbbbbb-0000-0000-0000-000000000002', 'cccccccc-0000-0000-0000-000000000003', 'ac000000-0000-0000-0000-000000000002', '✋', now(), now());
  raise exception 'FAIL: someone else answered the high five';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.as_user(:A);
insert into reactions (id, from_user, to_user, session_id, emoji, created_at, updated_at)
values ('f5000000-0000-0000-0000-000000000002', :A, :C, 'ac000000-0000-0000-0000-000000000002', '✋', now(), now());
select pg_temp.check(true, 'the owner can high five back');
reset role;
select pg_temp.check((select back from high_five_push_targets(:C, 'f5000000-0000-0000-0000-000000000001')) = false, 'high five push when the receiver opted in');
select pg_temp.check((select back from high_five_push_targets(:A, 'f5000000-0000-0000-0000-000000000002')) = true, 'the push knows a hand back');
select pg_temp.check((select count(*) from high_five_push_targets(:B, 'f5000000-0000-0000-0000-000000000001')) = 0, 'high five push only for its sender');
select pg_temp.check((select count(*) from claim_friend_push(array[:A, :A, :C]::uuid[])) = 2, 'first friend push of the day');
select pg_temp.check((select count(*) from claim_friend_push(array[:A]::uuid[])) = 1, 'second friend push of the day');
select pg_temp.check((select count(*) from claim_friend_push(array[:A, :C]::uuid[])) = 1, 'no third friend push the same day');
update friend_push_counts set day = day - 1 where user_id = :A;
select pg_temp.check((select count(*) from claim_friend_push(array[:A]::uuid[])) = 1, 'a new day starts the count again');
select pg_temp.as_user(:A);
update profiles set share_with_friends = false where user_id = :A;
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from friend_moves()) = 0, 'sharing off hides classes and walks too');
reset role;
select pg_temp.as_user(:A);
update profiles set share_with_friends = true where user_id = :A;
reset role;

-- "Moving today?" (FB-049). C asked A earlier (e…01); only A may answer, once, and only today.
select pg_temp.as_user(:B);
select answer_poke('e0000000-0000-0000-0000-000000000001', 'in');
reset role;
select pg_temp.as_user(:C);
select answer_poke('e0000000-0000-0000-0000-000000000001', 'in');
update pokes set answer = 'in', to_user = :B, kind = 'walk', updated_at = '2999-01-01T00:00:00Z' where id = 'e0000000-0000-0000-0000-000000000001';
select pg_temp.check((select answer is null and to_user = :A and kind is null from pokes where id = 'e0000000-0000-0000-0000-000000000001'), 'the asker cannot answer, move or change a sent question');
do $$ begin
  insert into pokes (id, from_user, to_user, line_id, kind, day, created_at, updated_at)
  values (gen_random_uuid(), 'cccccccc-0000-0000-0000-000000000003', 'aaaaaaaa-0000-0000-0000-000000000001', 0, 'come over', (now() at time zone 'Asia/Jakarta')::date - 1, now(), now());
  raise exception 'FAIL: a question took free text';
exception when check_violation then null; end $$;
reset role;
select pg_temp.as_user(:A);
insert into pokes (id, from_user, to_user, line_id, kind, answer, day, created_at, updated_at) values
  ('e0000000-0000-0000-0000-000000000003', :A, :C, 0, 'gym', 'in', (now() at time zone 'Asia/Jakarta')::date, now(), now()),
  ('e0000000-0000-0000-0000-000000000004', :A, :C, 0, 'gym', null, (now() at time zone 'Asia/Jakarta')::date - 1, now(), now());
select pg_temp.check((select answer is null and kind = 'gym' from pokes where id = 'e0000000-0000-0000-0000-000000000003'), 'a question starts without an answer');
select answer_poke('e0000000-0000-0000-0000-000000000001', 'later');
select answer_poke('e0000000-0000-0000-0000-000000000001', 'in');
do $$ begin
  perform * from answer_push_targets('aaaaaaaa-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001');
  raise exception 'FAIL: app called answer_push_targets';
exception when insufficient_privilege then null; end $$;
do $$ begin
  perform * from shared_workout_days('cccccccc-0000-0000-0000-000000000003', current_date - 1);
  raise exception 'FAIL: app called shared_workout_days';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((select answer = 'later' and updated_at > '2999-01-01T00:00:00Z' from pokes where id = 'e0000000-0000-0000-0000-000000000001'), 'the asker sees the first answer, newer than their own copy');
select pg_temp.check((select kind from pokes where id = 'e0000000-0000-0000-0000-000000000003') = 'gym', 'the receiver reads the question');
select answer_poke('e0000000-0000-0000-0000-000000000004', 'in');
select pg_temp.check((select answer from pokes where id = 'e0000000-0000-0000-0000-000000000004') is null, 'yesterday''s question takes no answer');
reset role;
select pg_temp.check((select answer from answer_push_targets(:A, 'e0000000-0000-0000-0000-000000000001')) = 'later', 'answer push to whoever asked');
select pg_temp.check((select count(*) from answer_push_targets(:C, 'e0000000-0000-0000-0000-000000000001')) = 0, 'answer push only from the one who answered');
select pg_temp.check((select kind from poke_push_targets(:A, 'e0000000-0000-0000-0000-000000000003')) = 'gym', 'question push carries its kind');
select pg_temp.check((select count(*) from poke_push_targets(:A, 'e0000000-0000-0000-0000-000000000004')) = 0, 'no push for yesterday''s question');
select pg_temp.as_user(:C);
select answer_poke('e0000000-0000-0000-0000-000000000003', 'next');
reset role;
select pg_temp.check((select answer = 'next' from pokes where id = 'e0000000-0000-0000-0000-000000000003') and (select count(*) from answer_push_targets(:C, 'e0000000-0000-0000-0000-000000000003')) = 0, '"Next time" arrives without a push');

-- Together days (FB-049). Only today's rows count here: clear what the tests above logged for A and C.
update class_logs set deleted_at = now() where user_id in (:A, :C);
update workout_sessions set finished_at = now() - interval '5 days' where user_id in (:A, :C) and finished_at is not null;
select pg_temp.as_user(:A);
insert into class_logs (id, user_id, done_on, done_at, class_type, body_parts, duration_min, effort, created_at, updated_at) values
  ('ac000000-0000-0000-0000-000000000011', :A, (now() at time zone 'Asia/Jakarta')::date, now(), 'walk', '{legs}', 10, 'easy', now(), now());
update profiles set share_classes_with_friends = true where user_id = :A;
reset role;
select pg_temp.as_user(:C);
update profiles set share_with_friends = true, share_classes_with_friends = false where user_id = :C;
insert into workout_sessions (id, user_id, template, variant, started_at, finished_at, created_at, updated_at)
values ('c0000000-0000-0000-0000-000000000011', :C, 'A', 'full', now(), now(), now(), now());
select pg_temp.check((select count(*) from together_days()) = 0, 'nothing logged in the session: no Together day');
insert into set_logs (id, user_id, session_id, exercise_id, pattern, set_no, weight_kg, reps, reps_in_reserve, created_at, updated_at)
values (gen_random_uuid(), :C, 'c0000000-0000-0000-0000-000000000011', 'leg_press', 'squat', 1, 40, 10, 2, now(), now());
select pg_temp.check((select count(*) from together_days()) = 0, 'a 10-minute walk is no workout yet');
reset role;
select pg_temp.as_user(:A);
insert into class_logs (id, user_id, done_on, done_at, class_type, body_parts, duration_min, effort, created_at, updated_at) values
  ('ac000000-0000-0000-0000-000000000012', :A, (now() at time zone 'Asia/Jakarta')::date, now(), 'bike', '{legs}', 10, 'easy', now(), now());
select pg_temp.check((select array_agg(display_name) from together_days()) = array['Cy'], 'both trained today: a Together day');
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((select array_agg(display_name) from together_days()) = array['Ann'], 'and the friend gets it too');
reset role;
select pg_temp.as_user(:B);
select pg_temp.check((select count(*) from together_days()) = 0, 'someone who is not a friend gets none');
reset role;
select pg_temp.as_user(:A);
update profiles set share_classes_with_friends = false where user_id = :A;
select pg_temp.check((select count(*) from together_days()) = 0, 'a hidden walk gives no Together day to its owner');
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from together_days()) = 0, 'nor to the friend, who would learn about the walk');
reset role;
select pg_temp.as_user(:A);
update profiles set share_classes_with_friends = true where user_id = :A;
reset role;
select pg_temp.as_user(:C);
update profiles set share_with_friends = false where user_id = :C;
select pg_temp.check((select count(*) from together_days()) = 0, 'sharing off: no Together day');
reset role;
select pg_temp.as_user(:A);
select pg_temp.check((select count(*) from together_days()) = 0, 'sharing off on one side ends it for both');
reset role;

-- Level ups and quiet friends (FB-083). A and C are friends. A's classes go; the only gym session is 5 days old.
update class_logs set deleted_at = now() where user_id = :A;
update workout_sessions set level_ups = '[{"group":"legs","level":4}]' where id = 'a0000000-0000-0000-0000-000000000001';
update workout_sessions set finished_at = now() - interval '5 days' where user_id = :A and finished_at is not null;
update profiles set share_with_friends = true, share_progress = true, share_classes_with_friends = false where user_id = :A;
do $$ begin
  update workout_sessions set level_ups = '{"group":"legs"}' where id = 'a0000000-0000-0000-0000-000000000001';
  raise exception 'FAIL: level_ups took something that is not a list';
exception when check_violation then null; end $$;
select pg_temp.as_user(:C);
select pg_temp.check((select level_ups -> 0 ->> 'level' from friend_level_ups()) = '4', 'a friend sees the level a workout raised');
select pg_temp.check((select last_day from friend_quiet() where user_id = :A) = (now() at time zone 'Asia/Jakarta')::date - 5, 'a friend quiet for 5 days shows, with the day');
reset role;
select pg_temp.as_user(:B);
select pg_temp.check((select count(*) from friend_level_ups()) = 0 and (select count(*) from friend_quiet()) = 0, 'someone who is not a friend sees neither');
reset role;
select pg_temp.as_user(:A);
select pg_temp.check((select count(*) from friend_quiet()) = 0, 'C shares nothing, so A learns nothing about C');
insert into class_logs (id, user_id, done_on, done_at, class_type, body_parts, duration_min, effort, created_at, updated_at) values
  ('ac000000-0000-0000-0000-000000000021', :A, (now() at time zone 'Asia/Jakarta')::date - 1, now() - interval '1 day', 'walk', '{legs}', 10, 'easy', now(), now());
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from friend_quiet()) = 0, 'a newer walk they keep private: nothing, not a wrong number');
reset role;
update profiles set share_classes_with_friends = true where user_id = :A;
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from friend_quiet()) = 0, 'a shared walk yesterday: not quiet');
reset role;
delete from class_logs where id = 'ac000000-0000-0000-0000-000000000021';
update profiles set share_quiet = false, share_progress = false where user_id = :A;
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from friend_quiet()) = 0, 'switched off: nobody gets the day');
select pg_temp.check((select count(*) from friend_level_ups()) = 0, 'progress not shared: no levels');
reset role;
update profiles set share_quiet = true, share_progress = true where user_id = :A;
update workout_sessions set finished_at = now() - interval '3 days' where user_id = :A and finished_at is not null;
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from friend_quiet()) = 0, '3 days is not quiet yet');
reset role;
update workout_sessions set finished_at = now() - interval '40 days' where user_id = :A and finished_at is not null;
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from friend_quiet()) = 0, 'after 30 days nobody is pointed at any more');
reset role;
update workout_sessions set finished_at = now() - interval '5 days' where user_id = :A and finished_at is not null;
update profiles set share_with_friends = false where user_id = :A;
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from friend_quiet()) = 0 and (select count(*) from friend_level_ups()) = 0, 'sharing off hides both');
insert into pokes (id, from_user, to_user, line_id, kind, day, created_at, updated_at)
values ('e0000000-0000-0000-0000-000000000009', :C, :A, 0, 'poke', (now() at time zone 'Asia/Jakarta')::date - 2, now(), now());
select pg_temp.check((select kind from pokes where id = 'e0000000-0000-0000-0000-000000000009') = 'poke', 'a poke is saved with its kind');
reset role;
update profiles set share_with_friends = true where user_id = :A;

-- One workout of a friend (FB-083). A shares sessions, progress and classes here.
insert into workout_sessions (id, user_id, template, variant, started_at, finished_at, back_note, created_at, updated_at) values
  ('ad000000-0000-0000-0000-000000000001', :A, 'A', 'full', now() - interval '2 hours', now() - interval '1 hour', 'secret note', now(), now());
insert into set_logs (id, user_id, session_id, exercise_id, set_no, weight_kg, reps, reps_in_reserve, created_at, updated_at) values
  ('ad000000-0000-0000-0000-000000000011', :A, 'ad000000-0000-0000-0000-000000000001', 'leg_press', 1, 40, 12, 2, now() - interval '110 min', now()),
  ('ad000000-0000-0000-0000-000000000012', :A, 'ad000000-0000-0000-0000-000000000001', 'leg_press', 2, 45, 10, 2, now() - interval '100 min', now()),
  ('ad000000-0000-0000-0000-000000000013', :A, 'ad000000-0000-0000-0000-000000000001', 'chest_press', 1, 20, 12, 2, now() - interval '90 min', now());
insert into class_logs (id, user_id, done_on, done_at, class_type, custom_name, body_parts, duration_min, effort, note, created_at, updated_at) values
  ('ad000000-0000-0000-0000-000000000002', :A, (now() at time zone 'Asia/Jakarta')::date, now(), 'other', 'typed name', '{full}', 45, 'hard', 'secret', now(), now());
select pg_temp.as_user(:C);
select pg_temp.check(friend_workout('ad000000-0000-0000-0000-000000000001') = '{"exercises": [{"exercise_id": "leg_press", "sets": 2, "lifts": [{"kg": 40, "reps": 12}, {"kg": 45, "reps": 10}]}, {"exercise_id": "chest_press", "sets": 1, "lifts": [{"kg": 20, "reps": 12}]}]}'::jsonb, 'friend workout: exercises in order, with weights while progress is shared');
select pg_temp.check(friend_workout('ad000000-0000-0000-0000-000000000002') = '{"type": "other", "minutes": 45}'::jsonb, 'friend workout: a class gives only type and minutes');
reset role;
select pg_temp.as_user(:B);
select pg_temp.check(friend_workout('ad000000-0000-0000-0000-000000000001') is null and friend_workout('ad000000-0000-0000-0000-000000000002') is null, 'friend workout: not for someone who is not a friend');
reset role;
update profiles set share_progress = false, share_classes_with_friends = false where user_id = :A;
select pg_temp.as_user(:C);
select pg_temp.check(friend_workout('ad000000-0000-0000-0000-000000000001') = '{"exercises": [{"exercise_id": "leg_press", "sets": 2}, {"exercise_id": "chest_press", "sets": 1}]}'::jsonb, 'friend workout: no weights or reps without progress');
select pg_temp.check(friend_workout('ad000000-0000-0000-0000-000000000002') is null, 'friend workout: a private class stays private');
reset role;
update profiles set share_with_friends = false where user_id = :A;
select pg_temp.as_user(:C);
select pg_temp.check(friend_workout('ad000000-0000-0000-0000-000000000001') is null, 'friend workout: sharing off hides it');
reset role;
update profiles set share_with_friends = true, share_progress = true, share_classes_with_friends = true where user_id = :A;
delete from class_logs where id = 'ad000000-0000-0000-0000-000000000002';
delete from set_logs where session_id = 'ad000000-0000-0000-0000-000000000001';
delete from workout_sessions where id = 'ad000000-0000-0000-0000-000000000001';

-- Levels on a friend's profile (FB-083). A shares progress here.
insert into workout_sessions (id, user_id, template, variant, started_at, finished_at, created_at, updated_at) values
  ('ae000000-0000-0000-0000-000000000001', :A, 'A', 'full', now() - interval '500 days', now() - interval '500 days', now(), now());
insert into set_logs (id, user_id, session_id, exercise_id, set_no, weight_kg, reps, created_at, updated_at) values
  ('ae000000-0000-0000-0000-000000000011', :A, 'ae000000-0000-0000-0000-000000000001', 'test_move', 1, 400, 10, now(), now()),
  ('ae000000-0000-0000-0000-000000000012', :A, 'ae000000-0000-0000-0000-000000000001', 'test_move', 2, 300, 10, now(), now()),
  ('ae000000-0000-0000-0000-000000000013', :A, 'ae000000-0000-0000-0000-000000000001', 'test_move', 3, 200, 10, now(), now()),
  ('ae000000-0000-0000-0000-000000000014', :A, 'ae000000-0000-0000-0000-000000000001', 'one_set', 1, 50, 10, now(), now());
select pg_temp.as_user(:C);
reset role;
update profiles set trophies = '{"crown": 2, "achievements": ["sessions-5"]}' where user_id = :A;
select pg_temp.as_user(:C);
select pg_temp.check(friend_progress(:A) -> 'trophies' ->> 'crown' = '2', 'friend trophies: shown while progress is shared');
select pg_temp.check((select jsonb_agg(l) from jsonb_array_elements(friend_progress(:A) -> 'level_sets') l where l ->> 'exercise_id' in ('test_move', 'one_set'))
  = '[{"exercise_id": "test_move", "kg": 300, "reps": 10}]'::jsonb, 'friend levels: the second-best set, also from long ago, and none from a single set');
reset role;
update profiles set share_progress = false where user_id = :A;
select pg_temp.as_user(:C);
select pg_temp.check(not (friend_progress(:A) ? 'level_sets') and not (friend_progress(:A) ? 'trophies'), 'friend levels and trophies: nothing without progress');
reset role;
update profiles set share_progress = true where user_id = :A;
delete from set_logs where session_id = 'ae000000-0000-0000-0000-000000000001';
delete from workout_sessions where id = 'ae000000-0000-0000-0000-000000000001';

-- Races (FB-083). A and C are friends, B is not.
select (now() at time zone 'Asia/Jakarta')::date as today \gset
select pg_temp.as_user(:B);
select pg_temp.check(start_race(:A, 3) is null, 'race: only with a friend');
reset role;
select pg_temp.as_user(:A);
select start_race(:C, 5) as race \gset
select pg_temp.check(start_race(:C, 4) is null, 'race: one open race per pair');
select pg_temp.check(not answer_race(:'race', 'yes', 5), 'race: the one who named the goal cannot say yes to it');
select pg_temp.check((select not my_turn and started_on is null from my_races()), 'race: the asker waits');
reset role;
select pg_temp.as_user(:B);
select pg_temp.check((select count(*) from my_races()) = 0 and not answer_race(:'race', 'yes', 5) and not answer_race(:'race', 'leave'), 'race: nobody else sees or touches it');
do $$ begin
  perform 1 from races; raise exception 'FAIL: races can be read';
exception when insufficient_privilege then raise notice 'ok: race: the table cannot be read'; end $$;
do $$ begin
  perform race_days('00000000-0000-0000-0000-000000000000', current_date); raise exception 'FAIL: race_days can be called';
exception when insufficient_privilege then raise notice 'ok: race: nobody can ask for the workout days'; end $$;
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((select my_turn from my_races()), 'race: the friend gets the question');
select pg_temp.check(answer_race(:'race', 'change', 2), 'race: the friend names another goal');
select pg_temp.check(not answer_race(:'race', 'yes', 2), 'race: and cannot accept their own');
reset role;
select pg_temp.as_user(:A);
select pg_temp.check(not answer_race(:'race', 'yes', 5), 'race: a yes to a goal that changed does not count');
select pg_temp.check(answer_race(:'race', 'yes', 2), 'race: a yes starts it');
reset role;
-- Running since 3 days ago. A: a gym day before the start, two workouts on one day, a 10-minute walk. C: nothing shared, two days.
update races set started_on = :'today'::date - 3 where id = :'race';
create temp table before_race as select id, finished_at from workout_sessions where user_id in (:A, :C);
update workout_sessions set finished_at = now() - interval '10 days' where user_id in (:A, :C) and finished_at is not null;
create temp table before_class as select id, deleted_at from class_logs where user_id in (:A, :C);
update class_logs set deleted_at = now() where user_id in (:A, :C);
insert into class_logs (id, user_id, done_on, done_at, class_type, body_parts, duration_min, effort, created_at, updated_at) values
  ('af000000-0000-0000-0000-000000000001', :A, :'today'::date - 2, now(), 'padel', '{full}', 60, 'solid', now(), now()),
  ('af000000-0000-0000-0000-000000000002', :A, :'today'::date - 2, now(), 'yoga', '{core}', 30, 'easy', now(), now()),
  ('af000000-0000-0000-0000-000000000003', :A, :'today'::date - 1, now(), 'walk', '{legs}', 10, 'easy', now(), now()),
  ('af000000-0000-0000-0000-000000000004', :C, :'today'::date - 1, now(), 'walk', '{legs}', 20, 'easy', now(), now());
select pg_temp.as_user(:A);
select pg_temp.check((select mine = 1 and theirs = 1 and result is null from my_races()), 'race: one a day, only what counts, only since the start');
reset role;
insert into class_logs (id, user_id, done_on, done_at, class_type, body_parts, duration_min, effort, created_at, updated_at) values
  ('af000000-0000-0000-0000-000000000005', :C, :'today', now(), 'padel', '{full}', 60, 'solid', now(), now());
select pg_temp.as_user(:A);
select pg_temp.check((select mine = 1 and theirs = 2 and result = 'them' from my_races()), 'race: the friend got there first');
reset role;
insert into class_logs (id, user_id, done_on, done_at, class_type, body_parts, duration_min, effort, created_at, updated_at) values
  ('af000000-0000-0000-0000-000000000006', :A, :'today', now(), 'padel', '{full}', 60, 'solid', now(), now());
select pg_temp.as_user(:C);
select pg_temp.check((select result = 'both' from my_races()), 'race: the same day is a win for both');
select start_race(:A, 5) as again \gset
select pg_temp.check(:'again' <> '' and (select count(*) from my_races()) = 2, 'race: a finished one can be raced again');
reset role;
select pg_temp.as_user(:A);
select pg_temp.check(answer_race(:'again', 'leave'), 'race: not now ends it');
select pg_temp.check((select count(*) from my_races()) = 1, 'race: and it is gone');
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from my_races()) = 1, 'race: for both');
reset role;
update friendships set deleted_at = now() where user_a = least(:A::uuid, :C::uuid) and user_b = greatest(:A::uuid, :C::uuid);
update friendships set deleted_at = null where user_a = least(:A::uuid, :C::uuid) and user_b = greatest(:A::uuid, :C::uuid);
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from my_races()) = 0, 'race: ends with the friendship, also when they follow again');
reset role;
delete from races;
delete from class_logs where id::text like 'af000000%';
update class_logs c set deleted_at = b.deleted_at from before_class b where b.id = c.id;
update workout_sessions w set finished_at = b.finished_at from before_race b where b.id = w.id;

-- Invites to train (FB-083). A and C are friends, B is not.
select (now() at time zone 'Asia/Jakarta')::date as today \gset
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from invite_to_train(array[:A, :B]::uuid[], 'gym', :'today'::date + 2, 'morning')) = 1, 'an invite reaches friends only');
select pg_temp.check((select count(*) from invite_to_train(array[:A]::uuid[], 'walk', :'today'::date + 2, 'morning')) = 0, 'the same day and part again changes nothing');
select pg_temp.check((select mine and user_id = :A and kind = 'gym' and answer is null from my_train_invites()), 'the sender sees it, without an answer');
do $$ begin
  perform invite_to_train(array['aaaaaaaa-0000-0000-0000-000000000001']::uuid[], 'gym', (now() at time zone 'Asia/Jakarta')::date + 8, 'morning');
  raise exception 'FAIL: invited more than 7 days ahead';
exception when raise_exception then if sqlerrm like 'FAIL%' then raise; end if; end $$;
do $$ begin
  perform 1 from train_invites;
  raise exception 'FAIL: read the invites table';
exception when insufficient_privilege then null; end $$;
select id as invite from my_train_invites() \gset
select pg_temp.check(not answer_train_invite(:'invite', 'in'), 'the sender cannot answer');
reset role;
select pg_temp.as_user(:B);
select pg_temp.check((select count(*) from my_train_invites()) = 0 and not answer_train_invite(:'invite', 'in') and not cancel_train_invite(:'invite'), 'someone else can neither see, answer nor cancel it');
reset role;
select pg_temp.as_user(:A);
select pg_temp.check((select not mine and user_id = :C from my_train_invites()), 'the friend sees who asked');
select pg_temp.check(not cancel_train_invite(:'invite'), 'the friend cannot cancel it');
select pg_temp.check(answer_train_invite(:'invite', 'in'), 'the friend answers');
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((select answer from my_train_invites()) = 'in', 'the sender sees the answer');
select pg_temp.check(cancel_train_invite(:'invite'), 'the sender cancels it');
select pg_temp.check((select count(*) from my_train_invites()) = 0, 'and no longer sees it');
reset role;
select pg_temp.as_user(:A);
select pg_temp.check((select count(*) from my_train_invites()) = 0 and not answer_train_invite(:'invite', 'next'), 'and it is gone for the friend');
select pg_temp.check((select count(*) from invite_to_train(array[:C]::uuid[], 'any', :'today'::date, 'evening')) = 1, 'today works too, in the other direction');
reset role;

-- Someone invited before they have an account gets the request when they join.
insert into auth.users values (:D, 'd@example.com');
insert into friend_invites (invited_by, email) values (:C, 'd@example.com');
select pg_temp.as_user(:D);
insert into profiles (id, user_id, display_name, sex, birth_year, height_cm, weight_kg, activity_factor, sessions_per_week, created_at, updated_at)
values (gen_random_uuid(), :D, 'Dee', 'F', 1995, 160, 55, 1.375, 3, now(), now());
select pg_temp.check((select display_name from my_friends()) = 'Cy', 'new user sees the request made before they joined');
select respond_friend((select friendship_id from my_friends()), false);
select pg_temp.check((select count(*) from my_friends()) = 0, 'declined request is gone');
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((select status from my_friends() where user_id = :D) = 'requested', 'rejecting is silent: it still says requested');
select unfriend((select friendship_id from my_friends() where user_id = :D));
select pg_temp.check((select count(*) from my_friends()) = 1, 'a sent request can be taken back');
select follow_user(:D);
select pg_temp.check((select status from my_friends() where user_id = :D) = 'requested', 'asking again after a rejection looks the same');
reset role;
select pg_temp.as_user(:D);
select pg_temp.check((select count(*) from my_friends()) = 0, 'but does not reach the person who rejected it');
select follow_user(:C);
select pg_temp.check((select status from my_friends()) = 'active', 'until they follow back: then both agreed');
select unfriend((select friendship_id from my_friends()));
select pg_temp.check((select count(*) from my_friends()) = 0, 'unfollowed');
reset role;
select pg_temp.as_user(:C);
select pg_temp.check((select count(*) from my_friends()) = 1, 'unfollowing ends it for both');

-- Unfriend: access ends at once, both ways.
select unfriend((select friendship_id from my_friends()));
select pg_temp.check((select count(*) from friend_feed()) = 0, 'after unfriend the feed is empty');
select pg_temp.check((select count(*) from my_train_invites()) = 0, 'after unfriend the invites are gone');
select pg_temp.check(friend_progress(:A) is null, 'after unfriend the profile is closed');
do $$ begin
  insert into reactions (id, from_user, to_user, session_id, emoji, created_at, updated_at)
  values (gen_random_uuid(), 'cccccccc-0000-0000-0000-000000000003', 'aaaaaaaa-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', '🔥', now(), now());
  raise exception 'FAIL: cheered after unfriend';
exception when insufficient_privilege then null; end $$;
reset role;
select pg_temp.check((select count(*) from friend_push_targets(:A, 'a0000000-0000-0000-0000-000000000002')) = 0, 'no friend push after unfriend');
select pg_temp.check((select count(*) from poke_push_targets(:C, 'e0000000-0000-0000-0000-000000000001')) = 0, 'no poke push after unfriend');

-- Istiqamah: the workout days of one account, found by email. B shares nothing with friends here and still gets their own.
do $$ declare who text; begin
  foreach who in array array['anon', 'authenticated'] loop
    if has_function_privilege(who, 'workout_days_by_email(text, date)', 'execute') then raise exception 'FAIL: % can call workout_days_by_email', who; end if;
  end loop;
end $$;
begin;
delete from class_logs where user_id = :B;
delete from set_logs where user_id = :B;
delete from workout_sessions where user_id = :B;
update profiles set share_with_friends = false, share_classes_with_friends = false where user_id = :B;
insert into workout_sessions (id, user_id, template, variant, started_at, finished_at, created_at, updated_at) values
  ('b1000000-0000-0000-0000-000000000001', :B, 'A', 'full', '2026-12-20 17:30+00', '2026-12-20 18:00+00', now(), now()), -- 21 Dec in Jakarta
  ('b1000000-0000-0000-0000-000000000002', :B, 'A', 'full', '2026-12-22 03:00+00', '2026-12-22 04:00+00', now(), now()), -- no sets
  ('b1000000-0000-0000-0000-000000000003', :B, 'A', 'full', '2026-12-23 03:00+00', null, now(), now()); -- not finished
insert into set_logs (id, session_id, user_id, exercise_id, set_no, reps, created_at, updated_at)
select gen_random_uuid(), id, :B, 'leg_press', 1, 10, now(), now() from workout_sessions where user_id = :B and id <> 'b1000000-0000-0000-0000-000000000002';
insert into class_logs (id, user_id, done_on, done_at, class_type, body_parts, duration_min, effort, created_at, updated_at) values
  (gen_random_uuid(), :B, '2026-12-24', now(), 'yoga', '{full}', 30, 'easy', now(), now()),
  (gen_random_uuid(), :B, '2026-12-25', now(), 'walk', '{legs}', 10, 'easy', now(), now());
select pg_temp.check(workout_days_by_email('b@EXAMPLE.com', '2026-12-01') = '{2026-12-21,2026-12-24}',
  'workout days by email: finished with a set or a class, Jakarta day, whatever is shared');
select pg_temp.check(workout_days_by_email('b@example.com', '2026-12-25') = '{}', 'workout days start at the asked day');
select pg_temp.check(workout_days_by_email('nobody@example.com', '2026-12-01') = '{}', 'an unknown email has no workout days');
rollback;

-- FB-088: a skill quest is the owner's alone, also while everything is shared.
select pg_temp.as_user(:A);
insert into skill_quests (id, user_id, quest_id, started_at, used_days, created_at, updated_at)
values ('f0000000-0000-0000-0000-000000000001', :A, 'carry-child', now(), '{2027-01-02}', now(), now());
select pg_temp.check((select count(*) from skill_quests) = 1, 'A reads their own skill quest');
select pg_temp.as_user(:B);
select pg_temp.check((select count(*) from skill_quests where user_id = :A) = 0, 'nobody else reads A''s skill quest');
update skill_quests set tests_passed = 3 where user_id = :A;
do $$ begin
  insert into skill_quests (id, user_id, quest_id, started_at, created_at, updated_at)
  values (gen_random_uuid(), 'aaaaaaaa-0000-0000-0000-000000000001', 'carry-child', now(), now(), now());
  raise exception 'FAIL: wrote a quest for someone else';
exception when insufficient_privilege then null; end $$;
select pg_temp.as_user(:A);
select pg_temp.check((select tests_passed from skill_quests where user_id = :A) = 0, 'B cannot change A''s skill quest');
reset role;

-- Delete my account: C goes completely, everyone else's rows are untouched.
select pg_temp.as_user(:C);
do $$ begin
  perform delete_account_rows('aaaaaaaa-0000-0000-0000-000000000001');
  raise exception 'FAIL: app called delete_account_rows';
exception when insufficient_privilege then null; end $$;
insert into gym_machines (id, household_id, machine_id, status, created_at, updated_at) values (gen_random_uuid(), my_household(), 'leg_press_machine', 'found', now(), now());
insert into food_logs (id, user_id, eaten_at, text, source, status, corrected, created_at, updated_at)
values (gen_random_uuid(), :C, now(), 'tempe', 'manual', 'ok', false, now(), now());
insert into class_logs (id, user_id, done_on, done_at, class_type, body_parts, duration_min, effort, created_at, updated_at)
values (gen_random_uuid(), :C, current_date, now(), 'spin', '{legs}', 45, 'solid', now(), now());
insert into skill_quests (id, user_id, quest_id, started_at, created_at, updated_at)
values (gen_random_uuid(), :C, 'carry-child', now(), now(), now());
reset role;
create temp table before_delete as
  select (select count(*) from workout_sessions where user_id <> :C) as sessions, (select count(*) from set_logs where user_id <> :C) as sets,
    (select count(*) from food_logs where user_id <> :C) as foods, (select count(*) from profiles where user_id <> :C) as profiles,
    (select count(*) from gym_machines) - 1 as machines, (select count(*) from households) - 1 as households;
select delete_account_rows(:C);
delete from auth.users where id = :C; -- fails if any row still points at C
select pg_temp.check(true, 'nothing is left that points at a deleted account');
select pg_temp.check((select (sessions, sets, foods, profiles, machines, households) from before_delete) =
  ((select count(*) from workout_sessions), (select count(*) from set_logs), (select count(*) from food_logs),
   (select count(*) from profiles), (select count(*) from gym_machines), (select count(*) from households)), 'other accounts keep every row');
