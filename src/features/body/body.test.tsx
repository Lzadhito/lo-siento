import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { localDate } from "../../domain/week/week";
import * as copy from "./copy";

const renderAt = (path: string) => render(() => <App Router={createAppRouter(memoryHistory(path))} />);
const click = (el: HTMLElement) => {
  fireEvent.click(el);
  flush();
};
const typeKg = (el: HTMLElement, value: string) => {
  fireEvent.change(el, { target: { value } });
  flush();
};
const saved = async () => (await list("body_metrics")).map((m) => [m.date, m.weight_kg]);
const today = () => localDate(new Date());
let profile: Profile;

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", {
    user_id: null, household_id: null, display_name: "Sam", sex: "M", birth_year: 1990, height_cm: 167, weight_kg: 76,
    activity_factor: 1.375, sessions_per_week: 2, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
  });
});

describe("body weight with a workout (FB-050)", () => {
  test("a typed weight is saved by Start session", async () => {
    const u = renderAt("/today");
    typeKg(await u.findByLabelText("Body weight in kg"), "75,4");
    click(u.getByRole("button", { name: "Start session" }));
    await waitFor(async () => expect(await list("workout_sessions")).toHaveLength(1));
    expect(await saved()).toEqual([[today(), 75.4]]);
  });

  test("it's optional: untouched or cleared saves nothing", async () => {
    const u = renderAt("/today");
    const field = await u.findByLabelText("Body weight in kg");
    expect(field.getAttribute("placeholder")).toBe("76");
    typeKg(field, "75");
    typeKg(field, "");
    click(u.getByRole("button", { name: "Start session" }));
    await waitFor(async () => expect(await list("workout_sessions")).toHaveLength(1));
    expect(await saved()).toEqual([]);
  });

  test("an unlikely number is not kept, and says what to type", async () => {
    const u = renderAt("/today");
    const field = (await u.findByLabelText("Body weight in kg")) as HTMLInputElement;
    typeKg(field, "7");
    expect(u.getByText(copy.typeHint)).toBeTruthy();
    expect(field.value).toBe("");
  });
});

describe("body weight on Profile (FB-050)", () => {
  test("the chart, and today's weight replaced by a second save", async () => {
    await create("body_metrics", { profile_id: profile.id, date: "2026-01-05", weight_kg: 77, waist_cm: null });
    const u = renderAt("/profile");
    expect(await u.findByRole("img", { name: /^Body weight, kg: .* 77$/ })).toBeTruthy();
    // − starts from the last weight.
    click(u.getByRole("button", { name: "Body lighter" }));
    click(u.getByRole("button", { name: copy.save }));
    await waitFor(async () => expect(await saved()).toContainEqual([today(), 76.9]));
    typeKg(u.getByLabelText("Body weight in kg"), "76.2");
    click(u.getByRole("button", { name: copy.save }));
    await waitFor(async () => expect(await saved()).toContainEqual([today(), 76.2]));
    expect(await saved()).toHaveLength(2);
    expect(await u.findByText(/76.2 kg · week average 76.2 kg/)).toBeTruthy();
  });
});
