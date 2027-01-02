# Data model

> **Mobile only, for now.** Side Quest is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

All tables have `id`, `created_at`, `updated_at`, `deleted_at`.
Personal data has `user_id`.

## Accounts
| Table | Key columns |
|---|---|
| households | name. One per account, made by the server; no two accounts share one (unique index) |
| profiles | user_id, household_id, display_name, sex, birth_year, height_cm, activity_factor, sessions_per_week, tier, level (starting/steady/strong, FB-003), is_pregnant_or_breastfeeding, share_with_partner (default false, legacy household sharing), share_with_friends (F42; the app sets it on for new profiles, FB-057, the column default stays false), share_classes_with_friends (null = not asked yet = no, FB-049), share_progress (the app sets it on for new profiles, FB-083, the column default stays false) and share_body_weight (default false, FB-053), share_quiet (default true, FB-083), trophies (FB-083: `{crown, achievements}` for friends, worked out by the phone, null unless progress is shared), share_button (default false, cp06), avatar (id of a ready-made avatar, null for the name's first letter, FB-051; friends see it next to the name), workout_package (FB-063: id of the ready-made plan, null for A and B; owner only), custom_plan (FB-104: `{days: [[exercise id]]}`, the person's own plan; owner only), side_quests (FB-077: ids of the picks, gym and sports, at least one; null for a profile from before, read as the gym; owner only) |

| ai_calls | user_id, day (Asia/Jakarta), count. Owner reads. Server only writes |
| ai_calls_total | day (Asia/Jakarta), count. AI calls by everyone together. Server only |

On the phone, `sync_meta` (Dexie only) remembers how far each table was restored.

## Training
| Table | Key columns |
|---|---|
| workout_sessions | user_id, template (A/B), variant (full/short), focus (FB-024 focus session id, null for A/B), started_at, finished_at, soreness (0-5, null when not answered), back_note, low_energy, weak_muscles (FB-015 pattern ids, null when none), too_easy (FB-052 exercise ids, null when not answered), next_focus (FB-052 focus session id picked for next time, null when none), level_ups (FB-083: `[{group, level}]` this workout raised, null when none) |
| class_logs | user_id, done_on (date, Asia/Jakarta), done_at, class_type (`src/content/class-types.ts`), custom_name (Other only), body_parts (legs/upper/core/full), duration_min (10-240), effort (easy/solid/hard), note. A class as a day's workout (FB-026), or a walk, bike or elliptical (class_type walk/bike/elliptical, FB-048). Same access as workout_sessions; not in the friends feed |
| set_logs | session_id, user_id, exercise_id, pattern, set_no, weight_kg, reps, reps_in_reserve |
| exercise_settings | user_id, exercise_id, current_weight_kg, calibrated, seat_note, photo_path |
| swaps | session_id, user_id, from_exercise, to_exercise, reason (not_found/busy/pain/bored), permanent (swap for good, undo = soft delete) |
| pain_checks | user_id, session_id, area, score, sharp, swelling, unstable |
| gym_machines (household) | machine_id, status (unknown/found/not_found_yet/absent), miss_count, photo_path |
| doubts | user_id, exercise_id, question, reply, replied_at |

## Food and body
| Table | Key columns |
|---|---|
| food_logs | user_id, eaten_at, text, items (json), kcal, protein_g, source (saved/catalog/ai/manual), status (ok/pending), corrected |
| my_foods | user_id, name, kcal, protein_g, use_count |
| body_metrics | user_id, date, weight_kg, waist_cm |
| checkins | user_id, date, answers (json), photo_path |

## Motivation
| Table | Key columns |
|---|---|
| rewards | user_id, milestone_type, milestone_value, text, shared, claimed_at |
| week_plans | user_id, week (Monday, Asia/Jakarta), days (0 = Mon ... 6 = Sun). The days picked for reminders; the latest pick up to this week applies (FB-100). Owner only, never shared, even while sharing is on |
| skill_quests | user_id, quest_id (`src/content/skill-quests.ts`), started_at, tests_passed, unlocked_at (null until the last test), used_days (Jakarta dates). Owner only, never shared (FB-088) |
| reactions | from_user, to_user, session_id (a session or a class log), emoji. ✋ is a high five; the hand back is a second row on the same session_id (FB-049). Receiver and session can't change afterwards |

## Notifications (FB-007, FB-008)
| Table | Key columns |
|---|---|
| push_subscriptions | user_id, endpoint, p256dh, auth. Owner only. Server-side only, not in Dexie |
| notify_prefs | user_id, remind_workout, remind_hour (5-21, Asia/Jakarta), tell_partner, hear_partner, tell_friends, hear_friends (F42). All default off. Owner only |

## Friends (F42)
Everyone has their own account; nobody shares a household. Friends are a circle like Hevy.
| Table | Key columns |
|---|---|
| friendships | user_a < user_b, requested_by, status (pending/active/declined), deleted_at. No direct read. Written only through `follow_user`, `respond_friend`, `unfriend`, read through `my_friends`. A follow that is accepted is a friendship both ways. A declined row is kept: the requester keeps seeing "requested", and asking again within 30 days doesn't reach the other person (FB-057) |
| friend_invites | Not used since FB-057. Invites that were open still reach the person when they join, until they expire (14 days) |
| pokes | "Moving today?" (FB-049): from_user, to_user, kind (gym/walk/any, or poke for one from the feed, FB-083; null from older app versions), answer (in/later/next, null = none), day (Asia/Jakarta), line_id (the line older versions show). Once per friend per day, no free text. Read by sender and receiver. Only the receiver answers, through `answer_poke`, once and on that day; a sent question can't change |
| train_invites | Inviting a friend to train (FB-083): from_user, to_user, kind (gym/walk/any), day (Asia/Jakarta), part (morning/afternoon/evening), answer (in/next, null = none), canceled_at. No direct access: `invite_to_train`, `answer_train_invite`, `cancel_train_invite`, `my_train_invites` |
| races | A race between two friends (FB-083): from_user, to_user, goal (2-30), proposed_by, started_on (Asia/Jakarta, null until both agree), ended_at. No direct access: `start_race`, `answer_race`, `my_races` (both counts, worked out from workouts each time). A trigger on friendships ends it |
| friend_push_counts | user_id, day (Asia/Jakarta), sent. At most two friend pushes per person per day. Server only (FB-049) |

On the phone: `pokes` syncs through the outbox; `friend_list`, `friend_feed`, `train_invites`, `races`, `together_days` (today and yesterday, from the function of the same name) are caches replaced on every fetch (never exported, never sent back).

## Static content (in `src/content/`, not in the database)
exercises, programs, machines, replacements, foods, warteg_packs, menus.

## Access rules (RLS)
| Data | Owner | Partner |
|---|---|---|
| Training, food, body, checkins, photos | read + write | read only if `share_with_partner` |
| rewards | read + write | read only if `shared` |
| gym_machines | both read + write | |
| doubts | write | read + reply (sending a "doubt" = deliberately sharing that item) |
| reactions | read | send only if the session is visible (partner) or in the friend feed; the owner may send ✋ back to a friend who high fived it |

| Data | Owner | Friend (active, both accepted) |
|---|---|---|
| Raw personal tables (sessions, sets, food, body, ...) | read + write | never |
| `friend_feed()`: name, session name, finish time, exercise and set counts, last 14 days | | only if `share_with_friends` |
| `friend_moves()`: name, finish time and kind (class, walk, bike, elliptical) of classes and walks, last 14 days | | only if `share_with_friends` and `share_classes_with_friends` |
| `friend_level_ups()`: muscle group and level a workout raised, last 14 days (FB-083) | | only if `share_with_friends` and `share_progress` |
| `friend_quiet()`: the day of the last workout friends can see, only when it was 4 to 30 days ago (FB-083) | | only if `share_with_friends` and `share_quiet` (default on), and no newer private class or walk |
| `friend_workout(session)`: exercises and set counts of one gym session, or type and minutes of a class or walk (FB-083) | | same rules as `friend_feed()` / `friend_moves()`; weights and reps only if `share_progress` |
| `friend_progress(user)`: name, finished workouts, heaviest set per exercise per day (last 365 days), and per exercise the set that holds its strength level, plus the crown and earned achievements (FB-083) | | only if `share_progress` |
| `my_races()`: how many days with a workout that counts since the race started (FB-083) | | only the other racer, after both agreed; no sharing switch needed |
| `friend_progress(user)`: body weight per day | | only if `share_progress` and `share_body_weight` |
| Profile | read + write | name and avatar, through `my_friends()` / `friend_feed()`. Any signed-in person gets the same two through `find_people()`, at least 2 letters and at most 20 results (FB-057) |
| Household, partner | | never |

`workout_days_by_email(email, since)`: only the days with a workout that counts, for the owner's habit in Istiqamah. Server only, through the `workout-days` function, which checks who is asking.

Derived values (complete week, calories left, trends) are computed, not stored.
