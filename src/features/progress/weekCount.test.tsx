import { render } from "@solidjs/testing-library";
import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { localDate } from "../../domain/week/week";
import { saveClass } from "../classes/actions";
import { WeekCount } from "./WeekCount";

let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  await create("profiles", {
    user_id: null, household_id: null, display_name: "Sari", sex: "F", birth_year: 1993, height_cm: 155, weight_kg: 62,
    activity_factor: 1.375, sessions_per_week: 2, level: "starting", tier: "tier_2", is_pregnant_or_breastfeeding: false, share_with_partner: false,
  });
  profile = (await list("profiles"))[0]!;
});

const trainedToday = () =>
  saveClass(profile, { class_type: "yoga", custom_name: null, body_parts: ["core"], duration_min: 60, effort: "solid", done_on: localDate(new Date()) });

describe("days this week (FB-100)", () => {
  test("nothing done yet", async () => {
    const u = render(() => <WeekCount profile={profile} />);
    expect(await u.findByText("0 of 2 days this week")).toBeTruthy();
    expect(u.getByText("Today is a good day for a workout.")).toBeTruthy();
  });

  test("two workouts on one day are one day", async () => {
    await trainedToday();
    await trainedToday();
    const u = render(() => <WeekCount profile={profile} />);
    expect(await u.findByText("1 of 2 days this week")).toBeTruthy();
  });
});
