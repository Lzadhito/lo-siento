import { fireEvent, render, waitFor, within } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import { logSet, startSession } from "./actions";

/** FB-041 and FB-042: one rest bar for the whole session, and fixing a set that was already checked. */

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  await create("profiles", {
    user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 170, weight_kg: 70,
    activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
  });
});

type Q = ReturnType<typeof within>;
/** An open session with these leg press sets already logged. */
async function openWith(sets: { kg: number; reps: number; rir?: number }[]) {
  const p = (await list("profiles"))[0]!;
  const s = await startSession(p, "A", false);
  for (const [i, x] of sets.entries()) await logSet(p, s.id, "leg_press", "squat", i + 1, x.kg, x.reps, x.rir ?? null);
  const u = render(() => <App Router={createAppRouter(memoryHistory("/session"))} />);
  return { u, legs: within(await u.findByRole("article", { name: "Leg press" })) };
}
const press = (q: Q, name: string | RegExp) => {
  fireEvent.click(q.getByRole("button", { name }));
  flush();
};
const edit = (legs: Q, n: number) => {
  press(legs, new RegExp(`^Set ${n} logged`));
  return within(legs.getByRole("group", { name: `Edit set ${n}` }));
};
const type = (q: Q, text: string) => {
  fireEvent.input(q.getByRole("textbox"), { target: { value: text } });
  flush();
};
const setNo = async (n: number) => (await db.set_logs.toArray()).find((s) => s.set_no === n);
const kgOf = (legs: Q, n: number) => (legs.getByLabelText(`Set ${n} weight in kg`) as HTMLInputElement).value;
const nextKg = (legs: Q) => kgOf(legs, 2);

describe("correcting a checked set (FB-042)", () => {
  test("kg and reps are saved on the same set, reps left stays, and it is queued to sync", async () => {
    const { legs } = await openWith([{ kg: 40, reps: 10, rir: 3 }]);
    const before = await setNo(1);
    const e = edit(legs, 1);
    type(e, "32,5");
    press(e, "More reps");
    press(e, "Save");
    expect(await legs.findByRole("button", { name: "Set 1 logged: 32.5 kg, 11 reps. Edit" })).toBeTruthy();
    expect(await setNo(1)).toMatchObject({ id: before!.id, weight_kg: 32.5, reps: 11, reps_in_reserve: 3 });
    expect(await db.set_logs.count()).toBe(1);
    const queued = (await db.outbox.toArray()).filter((o) => o.row_id === before!.id).map((o) => (o.payload as { weight_kg: number }).weight_kg);
    expect(queued.sort()).toEqual([32.5, 40]);
  });

  test("the sets still to log follow a correction of the last set", async () => {
    const { legs } = await openWith([{ kg: 40, reps: 10 }]);
    expect(nextKg(legs)).toBe("40");
    const e = edit(legs, 1);
    type(e, "30");
    press(e, "Save");
    await waitFor(() => expect(nextKg(legs)).toBe("30"));
  });

  test("a weight picked after that set is left alone", async () => {
    const { legs } = await openWith([{ kg: 40, reps: 10 }]);
    press(legs, "Set 2 heavier");
    expect(nextKg(legs)).toBe("42.5");
    const e = edit(legs, 1);
    type(e, "30");
    press(e, "Save");
    await legs.findByRole("button", { name: /^Set 1 logged: 30 kg/ });
    expect(nextKg(legs)).toBe("42.5");
  });

  test("correcting an older set changes only that set, also once the exercise is done", async () => {
    const { legs } = await openWith([{ kg: 40, reps: 10 }, { kg: 40, reps: 10 }, { kg: 40, reps: 10 }]);
    const e = edit(legs, 1);
    press(e, "Fewer reps");
    type(e, "20");
    press(e, "Save");
    await legs.findByRole("button", { name: "Set 1 logged: 20 kg, 9 reps. Edit" });
    expect(await setNo(2)).toMatchObject({ weight_kg: 40, reps: 10 });
  });

  test("an unusable weight is not saved, and Cancel changes nothing", async () => {
    const { legs } = await openWith([{ kg: 40, reps: 10 }]);
    const e = edit(legs, 1);
    type(e, "abc");
    press(e, "Save");
    expect(e.getByRole("status").textContent).toMatch(/Try a number/);
    type(e, "");
    press(e, "Save");
    expect(e.getByRole("status")).toBeTruthy(); // a machine has no bodyweight setting
    press(e, "Cancel");
    expect(legs.queryByRole("group", { name: "Edit set 1" })).toBeNull();
    expect(await setNo(1)).toMatchObject({ weight_kg: 40, reps: 10 });
  });
});

describe("each set has its own weight (FB-046)", () => {
  /** Leg press with three sets: the plan has two on a first day. */
  const three = async () => {
    const x = await openWith([]);
    await waitFor(() => expect(x.legs.getByRole("button", { name: "Log set 1" })).toHaveProperty("disabled", false));
    press(x.legs, "Add a set");
    return x;
  };
  const all = (legs: Q) => [1, 2, 3].map((n) => kgOf(legs, n));

  test("a change goes to the sets after it, but not over a set changed itself", async () => {
    const { legs } = await three();
    expect(all(legs)).toEqual(["40", "40", "40"]);
    press(legs, "Set 3 heavier");
    expect(all(legs)).toEqual(["40", "40", "42.5"]);
    press(legs, "Set 1 lighter");
    expect(all(legs)).toEqual(["37.5", "37.5", "42.5"]);
    press(legs, "Set 2 lighter");
    expect(all(legs)).toEqual(["37.5", "35", "42.5"]);
  });

  test("each set is logged with its own weight, and set 1 doesn't overrule a set 2 picked by hand", async () => {
    const { legs } = await three();
    press(legs, "Set 2 heavier");
    press(within(legs.getByRole("group", { name: "Reps left" })), "5+"); // easy: would raise set 2 to 42.5 from 40
    press(legs, "Set 1 lighter");
    press(legs, "Log set 1");
    press(await legs.findByRole("button", { name: "Log set 2" }).then(() => legs), "Log set 2");
    await legs.findByRole("button", { name: "Set 2 logged: 42.5 kg, 10 reps. Edit" });
    expect(await setNo(1)).toMatchObject({ weight_kg: 37.5 });
    // The current set's weight is kept, so a reopened session goes on from there.
    // Only this person's: a save from the test before can still land after the tables were cleared.
    const me = (await list("profiles"))[0]!.id;
    await waitFor(async () => expect(await list("exercise_settings", (s) => s.profile_id === me && s.exercise_id === "leg_press")).toMatchObject([{ current_weight_kg: 42.5 }]));
  });

  test("an easy first set still raises the sets after it when they weren't changed", async () => {
    const { legs } = await three();
    press(within(legs.getByRole("group", { name: "Reps left" })), "5+");
    press(legs, "Log set 1");
    await waitFor(() => expect(kgOf(legs, 2)).toBe("42.5"));
    expect(kgOf(legs, 3)).toBe("42.5");
  });
});

describe("set to set (FB-045)", () => {
  const ready = async () => {
    const x = await openWith([]);
    await waitFor(() => expect(x.legs.getByRole("button", { name: "Log set 1" })).toHaveProperty("disabled", false));
    return x;
  };
  const reps = (legs: Q, to: number) => {
    for (let i = 10; i > to; i--) press(legs, "Fewer reps");
  };

  test("under 8 reps eases the next set and says why", async () => {
    const { legs } = await ready();
    reps(legs, 6);
    press(legs, "Log set 1");
    await waitFor(() => expect(kgOf(legs, 2)).toBe("37.5"));
    expect(legs.getByText(/Easing the weight for the next set/)).toBeTruthy();
  });

  test("a weight set by hand is never changed, only a hint", async () => {
    const { legs } = await ready();
    press(legs, "Set 1 heavier");
    reps(legs, 6);
    press(legs, "Log set 1");
    expect(await legs.findByText(/Tap − to ease it/)).toBeTruthy();
    expect(kgOf(legs, 2)).toBe("42.5");
  });
});

describe("the rest bar (FB-041)", () => {
  const bar = () => within(document.body).queryByRole("timer", { name: "Rest" });

  test("one at a time: a set of another exercise takes it over, and skipping ends it", async () => {
    const { u, legs } = await openWith([]);
    await waitFor(() => expect(legs.getByRole("button", { name: "Log set 1" })).toHaveProperty("disabled", false));
    press(legs, "Log set 1");
    await waitFor(() => expect(bar()?.textContent).toMatch(/Leg press/));
    press(within(u.getByRole("article", { name: "Machine chest press" })), "Log set 1");
    await waitFor(() => expect(bar()?.textContent).toMatch(/Machine chest press/));
    expect(within(document.body).getAllByRole("timer")).toHaveLength(1);
    press(within(bar()!), "Skip rest");
    expect(bar()).toBeNull();
  });
});
