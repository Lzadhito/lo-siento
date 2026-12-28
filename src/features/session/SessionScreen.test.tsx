import { fireEvent, render, waitFor, within } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import { finishedSessions, readTraining } from "./history";
import { savePain, saveScreening } from "./actions";
import { DANGER_SIGNS } from "../../domain/safety/safety";
import { BODY_CHECKS } from "../safety/copy";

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
/** Taps a quick check chip. */
const tap = (u: U, label: string) => {
  fireEvent.click(u.getByLabelText(label));
  flush();
};

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  await create("profiles", profile);
});

describe("today's brief (FB-023: its own page)", () => {
  test("Home has the calendar, then a button to the brief", async () => {
    const u = renderAt("/");
    const start = await u.findByRole("link", { name: "Start your first session" });
    expect(start.getAttribute("href")).toBe("/today");
    expect(u.getByLabelText("This week").textContent).toContain("Your first session is ready");
    const calendar = u.getByLabelText("Calendar");
    expect(calendar.compareDocumentPosition(start) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(u.queryByText("Leg press")).toBeNull();
  });

  test("shows today's session with a why line and a start button", async () => {
    const u = renderAt("/today");
    expect((await u.findByTestId("brief-title")).textContent).toBe("Recommended");
    expect(u.getByText("Leg press")).toBeTruthy();
    expect(u.getByText(/Strong legs for squatting/)).toBeTruthy();
    expect(u.getByRole("button", { name: "Start session" })).toBeTruthy();
  });

  test("a profile without a tier is asked to pick one first", async () => {
    await db.profiles.clear();
    await create("profiles", { ...profile, tier: undefined });
    const u = renderAt("/today");
    expect(await u.findByText(/Pick your level first/)).toBeTruthy();
  });
});

describe("pre-session check", () => {
  test("screening answered in onboarding is not asked again", async () => {
    const p = (await list("profiles"))[0]!;
    await saveScreening(p, { back: false, knee: true });
    const u = renderAt("/today");
    expect(await u.findByRole("heading", { name: "Quick check" })).toBeTruthy();
    expect(u.queryByText("Anything we should know about?")).toBeNull();
  });

  test("first time shows the screening and the not-medical-advice note", async () => {
    const u = renderAt("/today");
    expect(await u.findByRole("heading", { name: "Quick check first" })).toBeTruthy();
    expect(u.getByText(/isn't medical advice/)).toBeTruthy();
  });

  test("the icons are named once picked, and the ? explains them without changing the answers (FB-038)", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    expect(u.getByTestId("check-picked").textContent).toMatch(/All good\? Just start/);
    tap(u, "Knee hurts");
    tap(u, "Low energy or poor sleep");
    expect(u.getByTestId("check-picked").textContent).toBe("Picked: Knee hurts, Low energy or poor sleep");

    click(u, "What the icons mean");
    // The sheet opens in a Portal, outside the app container.
    const legend = within(document.body).getByRole("dialog", { name: "What the icons mean" });
    for (const { label } of [...DANGER_SIGNS, ...BODY_CHECKS]) expect(within(legend).getByText(label)).toBeTruthy();
    fireEvent.click(within(legend).getByRole("button", { name: "Close" }));
    flush();
    expect(within(document.body).queryByRole("dialog")).toBeNull();
    expect((u.getByLabelText("Knee hurts") as HTMLInputElement).checked).toBe(true);
  });

  test("a danger sign takes the workout's place, so nothing can start; untapping brings it back", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    tap(u, "Numbness or weakness");
    expect(await u.findByRole("heading", { name: "Let's stop for today" })).toBeTruthy();
    expect(u.queryByRole("button", { name: "Start session" })).toBeNull();
    expect(u.queryByTestId("session-card")).toBeNull();
    expect((await readTraining((await list("profiles"))[0]!.id)).sessions).toHaveLength(0);
    tap(u, "Numbness or weakness");
    expect(await u.findByRole("button", { name: "Start session" })).toBeTruthy();
  });

  test("a clean check starts the session at the warm-up", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    click(u, "Start session");
    expect(await u.findByRole("heading", { name: "Warm-up, 5 minutes" })).toBeTruthy();
    // FB-002: a free pick. All eight are tabs with a slide each, and any tab can be chosen.
    const options = within(u.getByRole("tablist", { name: "Warm-up options" }));
    expect(options.getAllByRole("tab")).toHaveLength(8);
    expect(within(u.getByRole("region", { name: "Warm-up options" })).getAllByRole("group")).toHaveLength(8);
    fireEvent.click(options.getByRole("tab", { name: "Rowing machine" }));
    flush();
    expect(options.getAllByRole("tab").filter((t) => t.getAttribute("aria-selected") === "true").map((t) => t.textContent)).toEqual(["Rowing machine"]);
    expect(u.getByText(/keep your back tall/)).toBeTruthy();
    const core = within(u.getByRole("tablist", { name: "Core exercises" }));
    expect(core.getAllByRole("tab").map((t) => t.textContent)).toEqual(["Curl-up", "Beginner side plank", "Bird dog"]);
  });
});

describe("the quick check changes the workout as you tap (FB-029)", () => {
  const slides = (u: U) => within(u.getByTestId("session-carousel")).getAllByRole("group").map((g) => g.getAttribute("aria-label")!.replace(/^.*: /, ""));
  const tab = (u: U, name: string) => u.getByRole("radio", { name }) as HTMLInputElement;

  test("one tap each: no follow-up questions", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    tap(u, "Knee hurts");
    tap(u, "Hand or wrist hurts");
    for (const gone of ["Knee pain", "Which hand"]) expect(u.queryByRole("group", { name: gone })).toBeNull();
    expect(u.queryByLabelText("Swollen")).toBeNull();
  });

  test("knee: leg exercises leave the workout and Legs & glutes is switched off; untapping undoes it", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    expect(slides(u)).toContain("Leg press");
    tap(u, "Knee hurts");
    expect(slides(u)).toEqual(["Machine chest press", "Lat pulldown", "Glute bridge", "Farmer carry"]);
    expect(tab(u, "Legs & glutes").disabled).toBe(true);
    expect(u.getByTestId("check-notes").textContent).toMatch(/needs a rest day/);
    tap(u, "Knee hurts");
    expect(slides(u)).toContain("Leg press");
    expect(tab(u, "Legs & glutes").disabled).toBe(false);
    expect(u.queryByTestId("check-notes")).toBeNull();
  });

  test("a hurt hand moves an Upper body pick to Legs & glutes, and back when untapped", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    fireEvent.click(tab(u, "Upper body"));
    flush();
    tap(u, "Hand or wrist hurts");
    expect(u.getByTestId("brief-title").textContent).toBe("Legs & glutes");
    expect(tab(u, "Legs & glutes").checked).toBe(true);
    expect(tab(u, "Upper body").disabled).toBe(true);
    expect(tab(u, "Chest").disabled).toBe(true);
    expect(slides(u)).toEqual(["Leg press", "Bodyweight squat to bench", "Glute bridge", "Seated leg curl", "Standing calf raise", "Dead bug"]);
    tap(u, "Hand or wrist hurts");
    expect(u.getByTestId("brief-title").textContent).toBe("Upper body");
  });

  test("knee and hand together leave a short core day that can start", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    tap(u, "Knee hurts");
    tap(u, "Hand or wrist hurts");
    expect(tab(u, "Core").checked).toBe(true);
    expect(tab(u, "Recommended").disabled).toBe(true);
    expect(slides(u)).toEqual(["Glute bridge", "Dead bug", "Plank"]);
    click(u, "Start session");
    await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
    expect(await u.findByRole("article", { name: "Glute bridge" })).toBeTruthy();
    expect((await readTraining((await list("profiles"))[0]!.id)).sessions[0]!.focus).toBe("core");
  });

  test("a sore back drops carries, swaps the cable row for a supported row and holds the weights", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    fireEvent.click(tab(u, "Functional"));
    flush();
    tap(u, "Back hurts");
    expect(slides(u)).toEqual(["Bodyweight squat to bench", "Glute bridge", "Chest-supported dumbbell row", "Dead bug"]);
    expect(u.getByTestId("check-notes").textContent).toMatch(/no carries/);
    click(u, "Start session");
    await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
    expect(await u.findByRole("article", { name: "Chest-supported dumbbell row" })).toBeTruthy();
    expect(u.queryByRole("article", { name: "Farmer carry" })).toBeNull();
    expect(u.queryByRole("article", { name: "Suitcase carry" })).toBeNull();
  });

  test("low energy takes one set off", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    expect(u.getByTestId("session-card").textContent).toMatch(/2 sets each/);
    tap(u, "Low energy or poor sleep");
    expect(u.getByTestId("session-card").textContent).toMatch(/1 set each/);
  });

  test("the session opens with what Today showed, and Today keeps showing it while the session is open", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    tap(u, "Knee hurts");
    click(u, "Start session");
    await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
    expect(await u.findByText(/needs a rest day/)).toBeTruthy();
    expect(await u.findByRole("article", { name: "Machine chest press" })).toBeTruthy();
    expect(u.queryByRole("article", { name: "Leg press" })).toBeNull();
    expect(u.queryByText("Stair climber")).toBeNull();
    u.unmount();
    const again = renderAt("/today");
    await again.findByRole("button", { name: "Resume session" });
    expect(slides(again)).toEqual(["Machine chest press", "Lat pulldown", "Glute bridge", "Farmer carry"]);
  });
});

describe("a session", () => {
  test("all sections sit on one page; a set is logged from its row with the reps left", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    click(u, "Start session");
    await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
    // FB-014: one page, a tab per section.
    expect(u.getByRole("heading", { name: "Core" })).toBeTruthy();
    expect(within(u.getByRole("navigation", { name: "Sections" })).getAllByRole("tab")).toHaveLength(10);
    fireEvent.click(within(u.getByRole("article", { name: "Warm-up" })).getByRole("button", { name: "Done, next" }));
    flush();
    expect(u.getByRole("tab", { name: /Warm-up/ }).textContent).toMatch(/✓/);
    // FB-071: the section in progress is yellow, on its tab and its card. Nothing logged yet, so it's the first one to do.
    const doing = () => [
      u.getAllByRole("tab").filter((t) => t.classList.contains("tab-doing")).map((t) => t.textContent),
      u.getAllByRole("article").filter((c) => c.classList.contains("card-doing")).map((c) => c.getAttribute("aria-label")),
    ];
    expect(doing()).toEqual([["Core"], ["Core"]]);

    const card = within(await u.findByRole("article", { name: "Leg press" }));
    expect((card.getByLabelText("Set 1 weight in kg") as HTMLInputElement).value).toBe("40");
    expect(card.getByText(/aim for 10 to 12 reps/)).toBeTruthy();
    const logBtn = card.getByRole("button", { name: "Log set 1" }) as HTMLButtonElement;
    fireEvent.click(within(card.getByRole("group", { name: "Reps left" })).getByRole("button", { name: "3" }));
    flush();
    await waitFor(() => expect(logBtn.disabled).toBe(false));
    fireEvent.click(logBtn);
    flush();
    await waitFor(async () => {
      const sets = (await db.set_logs.toArray())[0];
      expect(sets).toMatchObject({ exercise_id: "leg_press", set_no: 1, weight_kg: 40, reps: 10, reps_in_reserve: 3 });
    });
    // FB-041: the rest sits in a Portal, outside the card.
    await waitFor(() => expect(within(document.body).getByRole("timer", { name: "Rest" }).textContent).toMatch(/60 s.*Next: set 2 at 40 kg.*Leg press/));
    expect(await card.findByRole("button", { name: /^Set 1 logged: 40 kg, 10 reps/ })).toBeTruthy();
    // One set in: the exercise that was started takes over, also when it's out of order.
    expect(doing()).toEqual([["Leg press"], ["Leg press"]]);
  });

  test("finishing needs at least one logged exercise; otherwise it offers to stop for today", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    click(u, "Start session");
    expect(await u.findByRole("button", { name: "Stop for today" })).toBeTruthy();
    expect(u.queryByRole("button", { name: "Finish session" })).toBeNull();
    const card = within(u.getByRole("article", { name: "Leg press" }));
    const logBtn = card.getByRole("button", { name: "Log set 1" }) as HTMLButtonElement;
    await waitFor(() => expect(logBtn.disabled).toBe(false)); // the new session has loaded
    fireEvent.click(logBtn);
    flush();
    // FB-033, FB-037: neither reps left nor soreness has to be answered.
    expect(await u.findByRole("group", { name: "Soreness" })).toBeTruthy();
    click(u, "Finish session");
    expect(await u.findByRole("heading", { name: "Nice work" })).toBeTruthy();
    const t = await readTraining((await list("profiles"))[0]!.id);
    expect(finishedSessions(t)[0]!.soreness).toBeNull();
    expect(t.sets[0]!.reps_in_reserve).toBeNull();
  });

  test("soreness is one row from 0 to 5; a second tap clears it", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    click(u, "Start session");
    const card = within(await u.findByRole("article", { name: "Leg press" }));
    const logBtn = card.getByRole("button", { name: "Log set 1" }) as HTMLButtonElement;
    await waitFor(() => expect(logBtn.disabled).toBe(false));
    fireEvent.click(logBtn);
    flush();
    const scale = within(await u.findByRole("group", { name: "Soreness" }));
    expect(scale.getAllByRole("button").map((b) => b.textContent)).toEqual(["0", "1", "2", "3", "4", "5"]);
    const pick = (n: string) => {
      fireEvent.click(scale.getByRole("button", { name: n }));
      flush();
    };
    pick("4");
    pick("4");
    expect(scale.getByRole("button", { name: "4" }).getAttribute("aria-pressed")).toBe("false");
    pick("0");
    click(u, "Finish session");
    await u.findByRole("heading", { name: "Nice work" });
    expect(finishedSessions(await readTraining((await list("profiles"))[0]!.id))[0]!.soreness).toBe(0);
  });
});

test("an open session is resumed on the next visit", async () => {
  const u = renderAt("/today");
  await u.findByRole("heading", { name: "Quick check first" });
  click(u, "Start session");
  await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
  u.unmount();
  const again = renderAt("/");
  expect(await again.findByRole("link", { name: "Resume session" })).toBeTruthy();
  expect(finishedSessions(await readTraining((await list("profiles"))[0]!.id))).toHaveLength(0);
});

describe("session focus (FB-024)", () => {
  const pick = async (u: U, name: string) => {
    fireEvent.click(await u.findByRole("radio", { name: new RegExp(`^${name}`) }));
    flush();
  };

  test("Recommended is picked by default; picking a focus changes the brief", async () => {
    const u = renderAt("/today");
    const rec = await u.findByRole("radio", { name: "Recommended" });
    expect((rec as HTMLInputElement).checked).toBe(true);
    await pick(u, "Chest");
    expect(u.getByTestId("brief-title").textContent).toBe("Chest");
    expect(u.getByText("Incline push-up on a bench")).toBeTruthy();
    expect(u.queryByText("Leg press")).toBeNull();
  });

  test("the brief shows the picked session as a carousel, one slide per exercise with its photo", async () => {
    const u = renderAt("/today");
    const carousel = await u.findByTestId("session-carousel");
    const slides = () => within(u.getByTestId("session-carousel")).getAllByRole("group");
    expect(slides()[0]!.getAttribute("aria-label")).toMatch(/^1 of \d+: Leg press$/);
    expect(within(slides()[0]!).getByRole("img", { name: "Leg press, moving from start to end" })).toBeTruthy();
    expect([...slides()[0]!.querySelectorAll("img")].map((i) => i.getAttribute("src"))).toEqual(["/media/exercises/Leg_Press/0.webp", "/media/exercises/Leg_Press/1.webp"]);
    expect(within(carousel).getByRole("button", { name: "Previous exercise" })).toHaveProperty("disabled", true);
    await pick(u, "Chest");
    expect(slides()[0]!.getAttribute("aria-label")).toMatch(/^1 of \d+: Machine chest press$/);
    expect(within(u.getByTestId("session-carousel")).getByRole("button", { name: "Show Incline push-up on a bench" })).toBeTruthy();
  });

  test("starting a focus session saves it and opens its list; A/B stays next", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    await pick(u, "Core");
    click(u, "Start session");
    expect(await u.findByRole("heading", { name: "Core" })).toBeTruthy();
    expect(await u.findByRole("article", { name: "Suitcase carry" })).toBeTruthy();
    expect(u.queryByRole("article", { name: "Leg press" })).toBeNull();
    const t = await readTraining((await list("profiles"))[0]!.id);
    expect(t.sessions[0]!.focus).toBe("core");
  });

  test("a knee that says stop legs turns Legs & glutes into Upper body", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    await pick(u, "Legs & glutes");
    tap(u, "Knee hurts");
    click(u, "Start session");
    await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
    expect(await u.findByRole("heading", { name: "Upper body" })).toBeTruthy();
    expect(await u.findByText(/needs a rest day/)).toBeTruthy();
    const t = await readTraining((await list("profiles"))[0]!.id);
    expect(t.sessions[0]!.focus).toBe("upper");
  });
});

describe("hurt hand (quick check)", () => {
  const pick = async (u: U, name: string) => {
    fireEvent.click(await u.findByRole("radio", { name: new RegExp(`^${name}`) }));
    flush();
  };

  test("both hands are saved, gripping moves sit out, legs stay", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    tap(u, "Hand or wrist hurts");
    click(u, "Start session");
    await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
    expect(await u.findByText(/Resting your hands today/)).toBeTruthy();
    expect(await u.findByRole("article", { name: "Leg press" })).toBeTruthy();
    expect(u.queryByRole("article", { name: "Machine chest press" })).toBeNull();
    const t = await readTraining((await list("profiles"))[0]!.id);
    expect(t.pains.filter((p) => p.session_id).map((p) => p.area)).toEqual(expect.arrayContaining(["hand_left", "hand_right"]));
  });

  test("an Upper body pick becomes Legs & glutes", async () => {
    const u = renderAt("/today");
    await u.findByRole("heading", { name: "Quick check first" });
    await pick(u, "Upper body");
    fireEvent.click(u.getByLabelText("Hand or wrist hurts"));
    flush();
    click(u, "Start session");
    await u.findByRole("heading", { name: "Warm-up, 5 minutes" });
    expect(await u.findByRole("heading", { name: "Legs & glutes" })).toBeTruthy();
    expect(await u.findByText(/Resting your hands today/)).toBeTruthy();
  });
});
