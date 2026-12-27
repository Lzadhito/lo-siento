import { fireEvent, render, within } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { coreBundles, findExercise } from "../../content";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { startSession } from "./actions";
import { coreChoices } from "./core";
import { emptyTraining, readTraining } from "./history";
import { buildToday, coreDose } from "./plan";
import { swapToday } from "./swap";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 170, weight_kg: 70,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", base);
});

const names = (o: { kneeMode?: boolean; hand?: "none" | "both"; back?: boolean; noHeavy?: boolean; taken?: string[] } = {}) =>
  coreChoices(emptyTraining, { kneeMode: o.kneeMode ?? false, avoid: { hand: o.hand ?? "none", back: o.back ?? false, noHeavy: o.noHeavy }, taken: o.taken ?? [] }).map((c) => c.name);

describe("core bundles (FB-064)", () => {
  test("every move exists and every lead is in its bundle", () => {
    for (const b of coreBundles) {
      expect(b.exercise_ids, b.id).toContain(b.lead);
      for (const id of b.exercise_ids) expect(findExercise(id), id).toBeTruthy();
    }
  });

  test("a normal day offers all of them, the default first", () => {
    expect(names()).toEqual(["Back-friendly", "Hang + leg raise", "Planks", "Ab wheel"]);
  });

  test("the quick check, knee mode and pregnancy take bundles away, never the default", () => {
    expect(names({ back: true })).toEqual(["Back-friendly"]);
    expect(names({ hand: "both" })).toEqual(["Back-friendly", "Planks"]);
    expect(names({ kneeMode: true })).toEqual(["Back-friendly", "Hang + leg raise", "Planks"]);
    expect(names({ noHeavy: true })).toEqual(["Back-friendly", "Planks"]);
  });

  test("a move already in the session drops out of the bundle", () => {
    const hang = coreChoices(emptyTraining, { kneeMode: false, avoid: { hand: "none", back: false }, taken: ["dead_bug"] }).find((c) => c.id === "core_hang")!;
    expect(hang.exercises.map((e) => e.id)).toEqual(["dead_hang", "hanging_knee_raise"]);
    expect(names({ taken: ["plank"] })).not.toContain("Planks");
  });

  test("each move says its own dose", () => {
    expect(["curl_up", "dead_hang", "hanging_knee_raise"].map(coreDose)).toEqual(["Hold 10 s", "Hold 20 s", "6-10 reps"]);
  });

  test("a swap counts for this session only", async () => {
    const s = await startSession(profile, "A", false);
    await swapToday(profile, s.id, "core", "core_hang", "bored");
    const at = async (sessionId?: string, back = false) =>
      buildToday({ profile, training: await readTraining(profile.id), now: new Date().toISOString(), lowEnergy: false, knee: "none", back, sessionId }).core.id;
    expect(await at(s.id)).toBe("core_hang");
    expect(await at()).toBe("core_big_3");
    expect(await at(s.id, true)).toBe("core_big_3");
  });

  test("swap on the core card", async () => {
    await startSession(profile, "A", false);
    const u = render(() => <App Router={createAppRouter(memoryHistory("/session"))} />);
    const card = within(await u.findByRole("article", { name: "Core" }));
    fireEvent.click(card.getByRole("button", { name: "Swap core" }));
    const page = within(document.body);
    const d = within(await page.findByRole("dialog", { name: "Swap core" }));
    expect(d.queryByRole("button", { name: "Use Back-friendly" })).toBeNull();
    expect(within(d.getByRole("region", { name: "Hang + leg raise" })).getByText("Not safe for back pain")).toBeTruthy();
    fireEvent.click(d.getByRole("button", { name: "Use Hang + leg raise" }));
    expect(await card.findByRole("tab", { name: "Hanging knee raise" })).toBeTruthy();
    expect(page.queryByRole("dialog")).toBeNull();
    expect((await list("swaps"))[0]).toMatchObject({ from_exercise: "core", to_exercise: "core_hang" });
  });
});
