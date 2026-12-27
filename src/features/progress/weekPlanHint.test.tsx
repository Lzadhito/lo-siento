import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { DAY_NAMES, dayIndex } from "../../domain/week/plan";
import { localDate } from "../../domain/week/week";
import { saveClass } from "../classes/actions";
import { WeekPlanSection } from "./WeekPlanSection";
import { readWeekPlan } from "./weekPlan";

let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  await create("profiles", {
    user_id: null, household_id: null, display_name: "Sari", sex: "F", birth_year: 1993, height_cm: 155, weight_kg: 62,
    activity_factor: 1.375, sessions_per_week: 2, level: "starting", tier: "tier_2", is_pregnant_or_breastfeeding: false, share_with_partner: false,
  });
  profile = (await list("profiles"))[0]!;
});

const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
const trainedOn = (when: Date) =>
  saveClass(profile, { class_type: "yoga", custom_name: null, body_parts: ["core"], duration_min: 60, effort: "solid", done_on: localDate(when) }, undefined, when);

describe("a week without a plan (FB-058)", () => {
  test("nothing done yet: today is a good day", async () => {
    const u = render(() => <WeekPlanSection profile={profile} />);
    expect(await u.findByText("Today is a good day for a workout.")).toBeTruthy();
  });

  test("a day that keeps coming back becomes the plan with one tap", async () => {
    await trainedOn(daysAgo(7));
    await trainedOn(daysAgo(14));
    const today = dayIndex(new Date());
    const u = render(() => <WeekPlanSection profile={profile} />);
    expect(await u.findByText(`You often train on ${DAY_NAMES[today]}. Make it your plan this week?`)).toBeTruthy();
    fireEvent.click(u.getByRole("button", { name: "Use these days" }));
    expect(await u.findByText("Today's on your plan")).toBeTruthy();
    await waitFor(async () => expect((await readWeekPlan(profile))?.days).toEqual([today]));
  });
});
