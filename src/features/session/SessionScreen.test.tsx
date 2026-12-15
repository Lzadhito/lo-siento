import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import { finishedSessions, readTraining } from "./history";

const profile = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 170, weight_kg: 70,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};

const renderAt = (path: string) => render(() => <App Router={createAppRouter(memoryHistory(path))} />);
type U = ReturnType<typeof renderAt>;
const click = (u: U, name: string | RegExp) => {
  fireEvent.click(u.getByRole("button", { name }));
  flush();
};

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  await create("profiles", profile);
});

describe("home", () => {
  test("shows today's session with a why line and a start button", async () => {
    const u = renderAt("/");
    expect(await u.findByText("Today: Session A")).toBeTruthy();
    expect(u.getByText("Leg press")).toBeTruthy();
    expect(u.getByText(/Strong legs for squatting/)).toBeTruthy();
    expect(u.getByRole("link", { name: "Start session" })).toBeTruthy();
  });

  test("a profile without a tier is asked to pick one first", async () => {
    await db.profiles.clear();
    await create("profiles", { ...profile, tier: undefined });
    const u = renderAt("/");
    expect(await u.findByText(/Pick your level first/)).toBeTruthy();
  });
});

describe("pre-session check", () => {
  test("first time shows the screening and the not-medical-advice note", async () => {
    const u = renderAt("/session");
    expect(await u.findByRole("heading", { name: "Quick check first" })).toBeTruthy();
    expect(u.getByText(/isn't medical advice/)).toBeTruthy();
  });

  test("a danger sign stops the session and no session is created", async () => {
    const u = renderAt("/session");
    await u.findByRole("heading", { name: "Quick check first" });
    fireEvent.click(u.getByLabelText("Numbness or weakness"));
    flush();
    click(u, "Continue");
    expect(await u.findByRole("heading", { name: "Let's stop for today" })).toBeTruthy();
    expect((await readTraining((await list("profiles"))[0]!.id)).sessions).toHaveLength(0);
  });

  test("a clean check starts the session at the warm-up", async () => {
    const u = renderAt("/session");
    await u.findByRole("heading", { name: "Quick check first" });
    click(u, "Continue");
    expect(await u.findByRole("heading", { name: "Warm-up, 5 minutes" })).toBeTruthy();
    expect(u.queryByText("Rowing machine")).toBeNull();
  });
});

describe("knee check (RULES.md)", () => {
  async function checkWith(u: U, score: number, toggles: string[] = []) {
    await u.findByRole("heading", { name: "Quick check first" });
    fireEvent.click(u.getByRole("button", { name: String(score), pressed: false }));
    flush();
    for (const label of toggles) {
      fireEvent.click(u.getByLabelText(label));
      flush();
    }
    click(u, "Continue");
    await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
  }
  const toExercises = async (u: U) => {
    click(u, "Done, next");
    await u.findByRole("heading", { name: "Core" });
    click(u, "Done, next");
    await pickSuggested(u);
  };

  test("sharp pain stops the leg exercises, upper body stays", async () => {
    const u = renderAt("/session");
    await checkWith(u, 2, ["Sharp"]);
    expect(await u.findByText(/needs a rest day/)).toBeTruthy();
    await toExercises(u);
    expect(await u.findByRole("heading", { name: "Machine chest press" })).toBeTruthy();
    expect(u.queryByRole("heading", { name: "Leg press" })).toBeNull();
  });

  test("pain 4+ stops the leg exercises too", async () => {
    const u = renderAt("/session");
    await checkWith(u, 4);
    await toExercises(u);
    expect(await u.findByRole("heading", { name: "Machine chest press" })).toBeTruthy();
  });

  test("pain 1-3 turns on knee mode: stair climber hidden, recumbent bike recommended", async () => {
    const u = renderAt("/session");
    await checkWith(u, 2);
    expect(await u.findByText(/Knee mode is on/)).toBeTruthy();
    expect(u.queryByText("Stair climber")).toBeNull();
    expect(u.getByText("Recumbent bike").parentElement?.textContent).toMatch(/Recommended/);
    await toExercises(u);
    expect(await u.findByRole("heading", { name: "Leg press" })).toBeTruthy();
  });
});

/** FB-010: the "What's next?" screen before each weighted exercise; take the suggested one. */
async function pickSuggested(u: ReturnType<typeof render>) {
  await u.findByRole("heading", { name: "What's next?" });
  fireEvent.click(u.getByRole("button", { name: /Suggested/ }));
  flush();
}

describe("a session", () => {
  test("warm-up to first set, then a logged set is saved with its reps left", async () => {
    const u = renderAt("/session");
    await u.findByRole("heading", { name: "Quick check first" });
    click(u, "Continue");
    await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
    click(u, "Done, next");
    await u.findByRole("heading", { name: "Core" });
    click(u, "Done, next");
    await pickSuggested(u);
    expect(await u.findByRole("heading", { name: "Leg press" })).toBeTruthy();
    expect(u.getByText("40 kg")).toBeTruthy();
    expect(u.getByText(/Set 1 of 2/)).toBeTruthy();
    click(u, "3");
    await waitFor(async () => {
      const sets = (await db.set_logs.toArray())[0];
      expect(sets).toMatchObject({ exercise_id: "leg_press", set_no: 1, weight_kg: 40, reps: 10, reps_in_reserve: 3 });
    });
    expect(await u.findByText("Rest")).toBeTruthy();
  });

  test("finishing needs at least one logged exercise; otherwise it offers to stop for today", async () => {
    const u = renderAt("/session");
    await u.findByRole("heading", { name: "Quick check first" });
    click(u, "Continue");
    // Walk every step without logging a set: warm-up, core, five exercises (stopped for pain), cardio.
    const advance = /^(Done, next|Done|Next exercise|Sharp pain\? Stop this exercise|.*Suggested)$/;
    for (let i = 0; i < 30 && !u.queryByRole("button", { name: "Stop for today" }); i++) {
      const btn = u.queryAllByRole("button", { name: advance })[0];
      if (btn) {
        fireEvent.click(btn);
        flush();
      }
      await new Promise((r) => setTimeout(r, 30));
    }
    expect(await u.findByRole("button", { name: "Stop for today" })).toBeTruthy();
  });
});

test("an open session is resumed on the next visit", async () => {
  const u = renderAt("/session");
  await u.findByRole("heading", { name: "Quick check first" });
  click(u, "Continue");
  await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
  u.unmount();
  const again = renderAt("/");
  expect(await again.findByRole("link", { name: "Resume session" })).toBeTruthy();
  expect(finishedSessions(await readTraining((await list("profiles"))[0]!.id))).toHaveLength(0);
});
