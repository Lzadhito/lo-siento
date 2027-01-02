import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { packages } from "../../content";
import { shieldFor, shields } from "../../content/shields";
import { db } from "../../data/db";
import { create, update } from "../../data/repo";
import type { Profile } from "../../data/types";
import { finishSession, logSet, startSession } from "../session/actions";
import { readTraining } from "../session/history";
import { dayRound, dueInPackage } from "../session/plan";
import { earnedShields, hasShields, paintedBySession, paintingOf } from "./data";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 170, weight_kg: 70,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  localStorage.clear();
  profile = await create("profiles", { ...base, workout_package: "functional" });
});

const training = () => readTraining(profile.id);
async function train(focus: string | null, empty = false) {
  const s = await startSession(profile, "A", false, "full", focus);
  if (!empty) await logSet(profile, s.id, "chest_press", "horizontal_push", 1, 10, 10, 2);
  await finishSession(profile, s.id, 1);
  await new Promise((r) => setTimeout(r, 2));
  return s.id;
}
const follow = async (id: string | null) => {
  await update("profiles", profile.id, { workout_package: id });
  profile = { ...profile, workout_package: id };
};

describe("content", () => {
  test("every package has a shield of 3 or 4 parts, and every day it ever had paints one", () => {
    for (const p of packages) {
      const def = shieldFor(p.id);
      expect([3, 4]).toContain(def.parts.length);
      for (const s of [...p.sessions, ...(p.retired?.map((r) => r.session) ?? [])])
        expect(shields.some((d) => d.parts.some((x) => x.ids.includes(s.id))), s.id).toBe(true);
    }
    expect(shieldFor(null).parts).toHaveLength(4);
    expect(shieldFor("custom").parts).toHaveLength(4);
    expect(shieldFor("calisthenics_pro").key).toBe("calisthenics");
    expect(shieldFor("gentle").key).toBe("functional");
  });
});

describe("shields from workouts", () => {
  test("a finished cycle is shield 1; a single day and an empty workout paint nothing", async () => {
    expect(hasShields(await training())).toBe(false);
    await train("upper");
    await train("functional_1", true);
    expect(hasShields(await training())).toBe(false);
    await train("functional_3");
    await train("gentle_1");
    const last = await train("functional_2");
    const t = await training();
    expect(earnedShields(t).map((s) => [s.n, s.def.key, s.emblem, s.workouts])).toEqual([[1, "functional", "tower", 3]]);
    expect(paintingOf(shieldFor("functional"), t).painted).toEqual([false, false, false]);
    expect(paintedBySession(t, last)!.painted).toEqual([true, true, true]);
  });

  test("A and B paint Full body, and shields of two packages share the numbering", async () => {
    for (let i = 0; i < 4; i++) await train(null);
    await follow("calisthenics");
    await train("calisthenics_1");
    await train("calisthenics_pro_2");
    await train("calisthenics_3");
    expect(earnedShields(await training()).map((s) => [s.def.key, s.emblem])).toEqual([["full_body", "tower"], ["calisthenics", "oak"]]);
  });

  test("days are suggested in order, and can be done in any order", async () => {
    expect(dueInPackage(profile, await training())).toBe("functional_1");
    await train("functional_3");
    expect(dueInPackage(profile, await training())).toBe("functional_1");
    await train("functional_1");
    expect(dueInPackage(profile, await training())).toBe("functional_2");
    expect(dayRound(profile, await training())!.done).toEqual(["One side", "Lift"]);
    await follow("calisthenics_pro");
    await train("calisthenics_1");
    expect(dueInPackage(profile, await training())).toBe("calisthenics_pro_2");
  });
});

test("Today paints the shield and any part picks its day; the shelf shows it afterwards", async () => {
  await train("functional_1");
  const u = render(() => <App Router={createAppRouter(memoryHistory("/today"))} />);
  await waitFor(() => expect(u.getByTestId("muscle-line").textContent).toBe("Last time: Lift. Next up: Climb."));
  const parts = () => [...u.getByTestId("muscle-picker").querySelectorAll("button")];
  expect(parts()).toHaveLength(3);
  expect(parts()[0]!.dataset.done).toBe("true");
  fireEvent.click(parts()[2]!);
  flush();
  expect(parts()[2]!.getAttribute("aria-pressed")).toBe("true");
});

test("Achievements has no shelf before anything is painted, and one shield after a cycle", async () => {
  const u = render(() => <App Router={createAppRouter(memoryHistory("/achievements"))} />);
  await waitFor(() => expect(u.getByText("Achievements", { selector: "h1" })).toBeTruthy());
  expect(u.queryByText("Shields")).toBeNull();
  for (const n of [1, 2, 3]) await train(`functional_${n}`);
  await waitFor(() => expect(u.getByTestId("shield-detail").textContent).toContain("Shield 1"));
  expect(u.getByTestId("shield-detail").textContent).toContain("3 workouts, 3 sets");
});

test("a shield from before this phone looked isn't celebrated, a newer one is", async () => {
  const key = `side-quest:shields-seen:${profile.id}`;
  for (const n of [1, 2, 3]) await train(`functional_${n}`);
  const first = render(() => <App Router={createAppRouter(memoryHistory("/achievements"))} />);
  await waitFor(() => expect(localStorage.getItem(key)).toBe("1"));
  expect(first.queryByRole("dialog", { name: "Reward moment" })?.textContent ?? "").not.toContain("is yours");
  first.unmount();
  localStorage.setItem(key, "0");
  const u = render(() => <App Router={createAppRouter(memoryHistory("/achievements"))} />);
  const dialog = await u.findByRole("dialog", { name: "Reward moment" });
  await waitFor(() => expect(dialog.textContent).toContain("Shield 1 is yours!"));
});

test("a walk paints nothing and brings no shelf", async () => {
  const s = await startSession(profile, "A", false, "full", null);
  await finishSession(profile, s.id, 1);
  expect(hasShields(await training())).toBe(false);
});
