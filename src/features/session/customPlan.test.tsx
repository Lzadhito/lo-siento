import { fireEvent, render, waitFor, within } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { customDays, customMoves } from "../../content/custom";
import { db } from "../../data/db";
import { create, list, update } from "../../data/repo";
import type { Profile } from "../../data/types";
import { finishSession, startSession } from "./actions";
import { readTraining } from "./history";
import { buildToday, dueInPackage, type TodayInput } from "./plan";
import { packageCard, pickPackage } from "../../test-packages";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 170, weight_kg: 70,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
const days = [["db_curl", "leg_press"], ["lat_pulldown"]];
let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", { ...base, workout_package: "custom", custom_plan: { days } });
});

const training = () => readTraining(profile.id);
const plan = async (focus: string | null, o: Partial<TodayInput> = {}, p = profile) =>
  buildToday({ profile: p, training: await training(), now: new Date().toISOString(), lowEnergy: false, knee: "none", focus, ...o });
const ids = (t: { items: { exercise: { id: string }; skipped: boolean }[] }) => t.items.filter((i) => !i.skipped).map((i) => i.exercise.id);

describe("My plan", () => {
  test("a day holds the person's moves in their order, and days take turns", async () => {
    expect(dueInPackage(profile, await training())).toBe("custom_1");
    expect(ids(await plan("custom_1"))).toEqual(["db_curl", "leg_press"]);
    for (const due of ["custom_2", "custom_1"]) {
      const id = dueInPackage(profile, await training())!;
      const s = await startSession(profile, "A", false, "full", id);
      await finishSession(profile, s.id, 1);
      expect(dueInPackage(profile, await training())).toBe(due);
    }
  });

  test("every move it offers can be planned", async () => {
    for (const e of customMoves) {
      const t = await plan("custom_1", {}, { ...profile, custom_plan: { days: [[e.id]] } });
      expect(t.items.map((i) => i.sets > 0), e.id).toEqual([true]);
    }
  });

  test("unknown moves and empty days are left out, and no plan means A and B", async () => {
    expect(customDays({ custom_plan: { days: [["nope"], ["leg_press", "nope", "leg_press"]] } })).toEqual([["leg_press"]]);
    expect(dueInPackage({ ...profile, custom_plan: null }, await training())).toBeNull();
    // A day removed elsewhere takes the last one left.
    expect(ids(await plan("custom_5"))).toEqual(["lat_pulldown"]);
  });

  test("build a plan on Today and follow it", async () => {
    await update("profiles", profile.id, { workout_package: null, custom_plan: null });
    const app = render(() => <App Router={createAppRouter(memoryHistory("/today"))} />);
    await waitFor(() => app.getByRole("button", { name: "Packages" }));
    fireEvent.click(packageCard("My plan"));
    flush();
    const editor = () => within(within(document.body).getByRole("dialog", { name: "My plan" }));
    const click = (name: string) => {
      fireEvent.click(editor().getByRole("button", { name }));
      flush();
    };
    expect(editor().getByRole("button", { name: "Add a move to Day 1" })).toHaveProperty("disabled", true);
    click("+ Add exercise");
    const search = (value: string) => {
      fireEvent.input(editor().getByRole("searchbox", { name: "Search exercise or muscle" }), { target: { value } });
      flush();
    };
    search("press LEG");
    expect(editor().queryByRole("button", { name: "Lat pulldown" })).toBeNull();
    search("zzz");
    editor().getByText("Nothing found.");
    search("press LEG");
    click("Leg press");
    click("Clear search");
    expect((editor().getByRole("searchbox", { name: "Search exercise or muscle" }) as HTMLInputElement).value).toBe("");
    search("back");
    click("Lat pulldown");
    click("Done (2)");
    click("Move Lat pulldown up");
    click("Save and use");
    await waitFor(() => expect(app.getByTestId("brief-title").textContent).toBe("My plan"));
    expect(app.getByTestId("package-place").textContent).toBe("1 of 1");
    const [saved] = await list("profiles");
    expect(saved!.custom_plan).toEqual({ days: [["lat_pulldown", "leg_press"]] });
    expect(saved!.workout_package).toBe("custom");
    pickPackage("Full body");
    await waitFor(() => expect(app.getByTestId("brief-title").textContent).toBe("Recommended"));
  });
});
