import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import { lowEnergy } from "./copy";

const profile = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
const renderAt = (path: string) => render(() => <App Router={createAppRouter(memoryHistory(path))} />);
const click = (el: HTMLElement) => {
  fireEvent.click(el);
  flush();
};

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
});

describe("catalog", () => {
  test("browse by place and tap to log", async () => {
    await create("profiles", profile);
    const u = renderAt("/food/browse");
    click(await u.findByRole("tab", { name: "Minimarket" }));
    const milk = u.getByRole("button", { name: "Log Susu UHT" });
    expect(milk.textContent).toContain("estimate");
    expect(milk.textContent).toMatch(/Rp6\.000/);
    click(milk);
    await waitFor(async () => expect((await list("food_logs"))[0]).toMatchObject({ text: "Susu UHT", source: "catalog" }));
  });
});

describe("warteg mode", () => {
  test("tick sides, see totals, log one plate", async () => {
    await create("profiles", profile);
    const u = renderAt("/food/warteg");
    click(await u.findByLabelText(/Nasi putih, half/));
    click(u.getByLabelText(/Tempe goreng/));
    expect(u.getByLabelText("Your plate").textContent).toContain("265 kcal");
    click(u.getByRole("button", { name: "Log this plate" }));
    await waitFor(async () => expect(await list("food_logs")).toHaveLength(1));
    const log = (await list("food_logs"))[0]!;
    expect(log).toMatchObject({ kcal: 265, source: "catalog" });
    expect(log.items).toHaveLength(2);
  });

  test("a ready pack logs in one tap", async () => {
    await create("profiles", profile);
    const u = renderAt("/food/warteg");
    click(await u.findByRole("button", { name: "Log Half rice, tempe, sayur bening, egg" }));
    await waitFor(async () => expect((await list("food_logs"))[0]!.items).toHaveLength(4));
  });
});

describe("home menu", () => {
  test("plate guide and three menus", async () => {
    await create("profiles", profile);
    const u = renderAt("/food/home-menu");
    expect(await u.findByLabelText("Plate guide")).toBeTruthy();
    expect(u.getByText("Vegetable omelette + tempe")).toBeTruthy();
  });
});

describe("low-energy card on Home", () => {
  async function seedDrops(p: { id: string }) {
    const days = ["2026-12-01", "2026-12-03", "2026-12-05"];
    const reps = [12, 10, 9];
    for (let i = 0; i < 3; i++) {
      const s = await create("workout_sessions", {
        profile_id: p.id, template: "A", variant: "full", started_at: `${days[i]}T01:00:00Z`, finished_at: `${days[i]}T02:00:00Z`,
        soreness: 2, back_note: null,
      });
      await create("set_logs", { profile_id: p.id, session_id: s.id, exercise_id: "leg_press", pattern: "squat", set_no: 1, weight_kg: 40, reps: reps[i]!, reps_in_reserve: 2 });
    }
  }

  test("drops and an empty food log: just asks", async () => {
    const p = await create("profiles", profile);
    await seedDrops(p);
    const u = renderAt("/");
    expect(await u.findByText(lowEnergy.ask)).toBeTruthy();
  });

  test("no drops: no card", async () => {
    await create("profiles", profile);
    const u = renderAt("/");
    await u.findByRole("link", { name: "Start your first session" });
    expect(u.queryByText(lowEnergy.title)).toBeNull();
  });
});
