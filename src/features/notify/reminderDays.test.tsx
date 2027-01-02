import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { beforeEach, expect, test } from "vitest";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { readReminderDays, saveWeekPlan } from "../progress/weekPlan";
import { ReminderDays } from "./ReminderDays";

let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  await create("profiles", {
    user_id: null, household_id: null, display_name: "Sari", sex: "F", birth_year: 1993, height_cm: 155, weight_kg: 62,
    activity_factor: 1.375, sessions_per_week: 2, level: "starting", tier: "tier_2", is_pregnant_or_breastfeeding: false, share_with_partner: false,
  });
  profile = (await list("profiles"))[0]!;
});

test("days picked in an earlier week carry on, and can be changed (FB-100)", async () => {
  await saveWeekPlan(profile, [0, 3], new Date(Date.now() - 14 * 24 * 60 * 60 * 1000));
  const u = render(() => <ReminderDays profile={profile} />);
  const monday = await u.findByRole("button", { name: "Mon" });
  expect(monday.getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(monday);
  await waitFor(async () => expect(await readReminderDays(profile)).toEqual([3]));
});
