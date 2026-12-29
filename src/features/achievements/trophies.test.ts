import { beforeEach, expect, test } from "vitest";
import { db } from "../../data/db";
import { create, list, update } from "../../data/repo";
import type { Profile } from "../../data/types";
import { earnedOf, shareTrophies } from "./trophies";

const base = {
  user_id: "me", household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
const mine = async () => (await list("profiles"))[0]!;
const move = (p: Profile) => create("class_logs", { profile_id: p.id, done_on: "2026-12-01", done_at: "2026-12-01T03:00:00Z", class_type: "padel", custom_name: null, body_parts: ["full"], duration_min: 60, effort: "solid", note: null });

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
});

test("crown and achievements go on the profile only while progress is shared, and only when they changed", async () => {
  const p = await create("profiles", { ...base, share_progress: false });
  await move(p);
  expect(await shareTrophies(p.id)).toBe(false);
  expect((await mine()).trophies).toBeUndefined();

  await update("profiles", p.id, { share_progress: true });
  expect(await shareTrophies(p.id)).toBe(true);
  expect((await mine()).trophies).toEqual({ crown: 1, achievements: ["first-session"] });
  expect(await shareTrophies(p.id)).toBe(false);

  await update("profiles", p.id, { share_progress: false });
  expect(await shareTrophies(p.id)).toBe(true);
  expect((await mine()).trophies).toBeNull();
  expect(await shareTrophies(p.id)).toBe(false);
});

test("food ones and ids this version doesn't know never show", () => {
  expect(earnedOf({ crown: 1, achievements: ["food-first", "from-a-newer-app", "sessions-5"] }).map((a) => a.id)).toEqual(["sessions-5"]);
  expect(earnedOf(null)).toEqual([]);
});
