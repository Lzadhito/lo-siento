import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { logText } from "./actions";
import { estimatePending, references } from "./estimate";
import * as copy from "./copy";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
const estimate = {
  items: [{ name: "Nasi uduk", portion: "1 plate", kcal: 350, protein_g: 6 }, { name: "Telur balado", portion: "1 egg", kcal: 140, protein_g: 7 }],
  kcal_total: 490, kcal_min: 400, kcal_max: 600, protein_g_total: 13,
};
let profile: Profile;

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", base);
});

describe("estimatePending", () => {
  test("pending entries become AI entries with components and a range", async () => {
    await logText(profile, "nasi uduk telur balado", null, null);
    const seen: unknown[] = [];
    expect(await estimatePending(profile.id, async (req) => (seen.push(req), estimate))).toBe(1);
    const log = (await list("food_logs"))[0]!;
    expect(log).toMatchObject({ source: "ai", status: "ok", kcal: 490, protein_g: 13, kcal_min: 400, kcal_max: 600 });
    expect(log.items).toHaveLength(2);
    // Only the text and the reference list go out (rule 4).
    expect(Object.keys(seen[0] as object).sort()).toEqual(["references", "text"]);
    expect(JSON.stringify(seen[0])).not.toContain("Sam");
  });

  test("a failure or a bad answer leaves the entry pending", async () => {
    await logText(profile, "bakso", null, null);
    expect(await estimatePending(profile.id, async () => null)).toBe(0);
    expect(await estimatePending(profile.id, async () => ({ ...estimate, kcal_min: 9999 }))).toBe(0);
    expect(await estimatePending(profile.id, async () => Promise.reject(new Error("offline")))).toBe(0);
    expect((await list("food_logs"))[0]!.status).toBe("pending");
  });

  test("references carry names and numbers only", () => {
    const r = references([{ id: "m", profile_id: "p", name: "Oatmeal", kcal: 150, protein_g: 5, use_count: 1, created_at: "", updated_at: "", deleted_at: null }]);
    expect(r.at(-1)).toEqual({ name: "Oatmeal", portion: "my portion", kcal: 150, protein_g: 5 });
  });
});

describe("AI entries on the food screen", () => {
  test("show components and range, and can be fixed", async () => {
    await logText(profile, "nasi uduk telur balado", null, null);
    await estimatePending(profile.id, async () => estimate);
    const u = render(() => <App Router={createAppRouter(memoryHistory("/food"))} />);
    expect(await u.findByText("about 490 kcal (400 to 600) · 13 g")).toBeTruthy();
    expect(u.getByText(copy.aiBadge)).toBeTruthy();
    fireEvent.click(u.getByRole("button", { name: "Fix nasi uduk telur balado" }));
    flush();
    fireEvent.input(u.getByLabelText("kcal for nasi uduk telur balado"), { target: { value: "550" } });
    flush();
    fireEvent.click(u.getByRole("button", { name: "OK" }));
    flush();
    await waitFor(async () => expect((await list("food_logs"))[0]).toMatchObject({ kcal: 550, corrected: true }));
    expect(await u.findByText(copy.aiCorrectedBadge)).toBeTruthy();
  });
});
