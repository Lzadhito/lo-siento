import { fireEvent, render, waitFor, within } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import * as copy from "./copy";

const profile = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};

const renderAt = (path: string) => render(() => <App Router={createAppRouter(memoryHistory(path))} />);
const type = (el: HTMLElement, value: string) => {
  fireEvent.input(el, { target: { value } });
  flush();
};

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
});

describe("food screen", () => {
  test("shows the allowance as an estimate", async () => {
    await create("profiles", profile);
    const u = renderAt("/food");
    expect(await u.findByText("Left today")).toBeTruthy();
    expect(u.getByText(copy.estimateNote)).toBeTruthy();
    expect(u.queryByText(copy.pregnantNote)).toBeNull();
  });

  test("pregnant or breastfeeding shows the no-deficit note", async () => {
    await create("profiles", { ...profile, sex: "F", is_pregnant_or_breastfeeding: true });
    const u = renderAt("/food");
    expect(await u.findByText(copy.pregnantNote)).toBeTruthy();
  });

  test("fuel check (FB-009): a low weigh-in pauses the deficit, with no label or number", async () => {
    const p = await create("profiles", profile);
    const today = new Date().toISOString().slice(0, 10);
    await create("body_metrics", { profile_id: p.id, date: today, weight_kg: 50, waist_cm: null });
    const u = renderAt("/food");
    const note = await u.findByRole("status", { name: "Fuel check" });
    expect(note.textContent).toContain(copy.fuelNote.low_weight);
    expect(note.textContent).not.toMatch(/underweight|BMI|\d/i);
    expect(u.queryByText(copy.pregnantNote)).toBeNull();
  });

  test("no fuel note at a normal weight", async () => {
    await create("profiles", profile);
    const u = renderAt("/food");
    await u.findByText("Left today");
    expect(u.queryByRole("status", { name: "Fuel check" })).toBeNull();
  });

  test("search, pick, then log a catalog food at its usual portion, labelled as an estimate", async () => {
    await create("profiles", profile);
    const u = renderAt("/food");
    type(await u.findByLabelText("Search food"), "tem");
    const result = u.getByRole("button", { name: "Pick Tempe goreng" });
    expect(result.textContent).toContain(copy.unverifiedBadge);
    fireEvent.click(result);
    flush();
    expect((u.getByLabelText("Grams") as HTMLInputElement).value).toBe("40");
    expect(await list("food_logs")).toHaveLength(0);
    fireEvent.click(u.getByRole("button", { name: "Log it" }));
    flush();
    await waitFor(async () => expect(await list("food_logs")).toHaveLength(1));
    expect((await list("food_logs"))[0]).toMatchObject({ source: "catalog", text: "Tempe goreng" });
    expect(await u.findByLabelText("Remove Tempe goreng")).toBeTruthy();
  });

  test("FB-028: grams can change before logging; the numbers follow", async () => {
    await create("profiles", profile);
    const u = renderAt("/food");
    type(await u.findByLabelText("Search food"), "tem");
    fireEvent.click(u.getByRole("button", { name: "Pick Tempe goreng" }));
    flush();
    type(u.getByLabelText("Grams"), "100");
    expect(u.getByRole("status", { name: "Amount numbers" }).textContent).toContain("325 kcal · 20 g protein");
    fireEvent.click(u.getByRole("button", { name: "More grams" }));
    flush();
    expect((u.getByLabelText("Grams") as HTMLInputElement).value).toBe("110");
    fireEvent.click(u.getByRole("button", { name: "Less grams" }));
    flush();
    type(u.getByLabelText("Grams"), "");
    expect((u.getByRole("button", { name: "Log it" }) as HTMLButtonElement).disabled).toBe(true);
    type(u.getByLabelText("Grams"), "100");
    fireEvent.click(u.getByRole("button", { name: "Log it" }));
    flush();
    await waitFor(async () => expect(await list("food_logs")).toHaveLength(1));
    expect((await list("food_logs"))[0]).toMatchObject({ text: "Tempe goreng, 100 g", kcal: 325, protein_g: 20 });
  });

  test("FB-028: cancel goes back without logging", async () => {
    await create("profiles", profile);
    const u = renderAt("/food");
    type(await u.findByLabelText("Search food"), "tem");
    fireEvent.click(u.getByRole("button", { name: "Pick Tempe goreng" }));
    flush();
    fireEvent.click(u.getByRole("button", { name: "Cancel" }));
    flush();
    expect(u.queryByLabelText("Grams")).toBeNull();
    expect(u.getByRole("button", { name: "Pick Tempe goreng" })).toBeTruthy();
    expect(await list("food_logs")).toHaveLength(0);
  });

  test("FB-028: a saved food found by search asks for servings", async () => {
    const p = await create("profiles", profile);
    await create("my_foods", { profile_id: p.id, name: "Oatmeal", kcal: 150, protein_g: 5, use_count: 1 });
    const u = renderAt("/food");
    await u.findByRole("button", { name: "Log Oatmeal" });
    type(u.getByLabelText("Search food"), "oat");
    fireEvent.click(u.getByRole("button", { name: "Pick Oatmeal" }));
    flush();
    type(u.getByLabelText("Servings"), "2");
    fireEvent.click(u.getByRole("button", { name: "Log it" }));
    flush();
    await waitFor(async () => expect(await list("food_logs")).toHaveLength(1));
    expect((await list("food_logs"))[0]).toMatchObject({ text: "Oatmeal, 2 servings", kcal: 300, protein_g: 10 });
  });

  test("free text without numbers waits for an estimate", async () => {
    await create("profiles", profile);
    const u = renderAt("/food");
    type(await u.findByLabelText("What did you eat?"), "Nasi uduk");
    fireEvent.submit(u.getByRole("form", { name: "Something else" }));
    flush();
    expect(await u.findByText(copy.pendingNote(1))).toBeTruthy();
    expect((await list("food_logs"))[0]).toMatchObject({ status: "pending", kcal: null });
  });

  test("a saved my-food item logs in one tap", async () => {
    const p = await create("profiles", profile);
    await create("my_foods", { profile_id: p.id, name: "Oatmeal", kcal: 150, protein_g: 5, use_count: 3 });
    const u = renderAt("/food");
    fireEvent.click(await u.findByRole("button", { name: "Log Oatmeal" }));
    flush();
    await waitFor(async () => expect(await list("food_logs")).toHaveLength(1));
    expect((await list("my_foods"))[0]!.use_count).toBe(4);
  });

  test("over the allowance shows the lightest pick and tomorrow line", async () => {
    const p = await create("profiles", profile);
    await create("food_logs", {
      profile_id: p.id, eaten_at: new Date().toISOString(), text: "Big lunch", items: [], kcal: 5000, protein_g: 50,
      source: "manual", status: "ok", corrected: false,
    });
    const u = renderAt("/food");
    expect(await u.findByText(copy.tomorrowNormal)).toBeTruthy();
  });
});

describe("weight screen", () => {
  test("saves a weight and shows the week average", async () => {
    await create("profiles", profile);
    const u = renderAt("/weight");
    type(await u.findByLabelText("Weight (kg)"), "75.4");
    fireEvent.click(u.getByRole("button", { name: "Save for today" }));
    flush();
    expect(await within(u.getByRole("list", { name: "Weekly averages" })).findByText(/75\.4 kg/)).toBeTruthy();
  });
});
