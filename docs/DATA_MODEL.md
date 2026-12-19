# Data model

> **Mobile only, for now.** Lo Siento is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

All tables have `id`, `created_at`, `updated_at`, `deleted_at`.
Personal data has `user_id`.

## Accounts
| Table | Key columns |
|---|---|
| households | name |
| profiles | user_id, household_id, display_name, sex, birth_year, height_cm, activity_factor, sessions_per_week, tier, level (starting/steady/strong, FB-003), is_pregnant_or_breastfeeding, share_with_partner (default false), share_button (default false, cp06) |

## Training
| Table | Key columns |
|---|---|
| workout_sessions | user_id, template (A/B), variant (full/short), focus (FB-024 focus session id, null for A/B), started_at, finished_at, soreness (1-5), back_note, low_energy |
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
| week_plans | user_id, week (Monday, Asia/Jakarta), days (0 = Mon ... 6 = Sun). Optional (FB-006). Owner only, never shared, even while sharing is on |
| reactions | from_user, to_user, session_id, emoji |

## Notifications (FB-007, FB-008)
| Table | Key columns |
|---|---|
| push_subscriptions | user_id, endpoint, p256dh, auth. Owner only. Server-side only, not in Dexie |
| notify_prefs | user_id, remind_workout, remind_hour (5-21, Asia/Jakarta), tell_partner, hear_partner. All default off. Owner only |

## Static content (in `src/content/`, not in the database)
exercises, programs, machines, replacements, foods, warteg_packs, menus.

## Access rules (RLS)
| Data | Owner | Partner |
|---|---|---|
| Training, food, body, checkins, photos | read + write | read only if `share_with_partner` |
| rewards | read + write | read only if `shared` |
| gym_machines | both read + write | |
| doubts | write | read + reply (sending a "doubt" = deliberately sharing that item) |
| reactions | read | send only if the session is visible |

Derived values (complete week, calories left, trends) are computed, not stored.
