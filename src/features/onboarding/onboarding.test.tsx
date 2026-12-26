import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { db } from "../../data/db";
import { list } from "../../data/repo";
import { hasScreening, readTraining } from "../session/history";
import { readWeekPlan } from "../progress/weekPlan";
import { OnboardingScreen } from "./OnboardingScreen";
import { readDraft, readPendingReminder } from "./storage";

type Utils = ReturnType<typeof render>;

beforeEach(async () => {
  localStorage.clear();
  await Promise.all([...db.tables].map((t) => t.clear()));
});

const click = (u: Utils, name: string | RegExp) => {
  flush();
  fireEvent.click(u.getByRole("button", { name }));
  flush();
};
const type = (u: Utils, label: string, value: string) => {
  fireEvent.input(u.getByLabelText(label), { target: { value } });
  flush();
};
const heading = (u: Utils) => u.getByRole("heading", { level: 1 }).textContent;

/** Walks every step with a sample person. Stops on Done. */
function walk(u: Utils, opts: { sex?: "Male" | "Female"; remind?: boolean } = {}) {
  click(u, "Let's set you up");
  type(u, "Name", "Sari");
  click(u, "Next");
  click(u, opts.sex ?? "Female");
  click(u, "Next");
  type(u, "Birth year", "1993");
  click(u, "Next");
  type(u, "Height (cm)", "155");
  type(u, "Weight (kg)", "62");
  click(u, "Next");
  fireEvent.click(u.getByLabelText("Knee problems"));
  click(u, "Next");
  click(u, "Mon");
  click(u, "Thu");
  click(u, "Sat");
  click(u, "Next");
  click(u, "Next"); // recommended level
  if (opts.remind) {
    fireEvent.click(u.getByLabelText("Remind me on my days"));
    flush();
    click(u, "Next");
  } else click(u, "Skip");
  click(u, "Skip"); // the treat
}

describe("onboarding", () => {
  test("starts at Welcome with no profile fields and no partner talk", () => {
    const u = render(() => <OnboardingScreen />);
    expect(heading(u)).toBe("Hey, welcome!");
    expect(u.queryByText(/partner|household|share/i)).toBeNull();
  });

  test("walks all steps and saves profile, screening and this week's plan", async () => {
    const onDone = vi.fn();
    const u = render(() => <OnboardingScreen onDone={onDone} />);
    walk(u);
    expect(heading(u)).toBe("You're all set, Sari!");
    click(u, "Let's go");
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    const [p] = await list("profiles");
    expect(p).toMatchObject({ display_name: "Sari", sex: "F", birth_year: 1993, height_cm: 155, weight_kg: 62, sessions_per_week: 3, share_with_partner: false });
    expect(p!.level).toBe("starting");
    const t = await readTraining(p!.id);
    expect(hasScreening(t)).toBe(true);
    expect(t.pains.some((x) => x.area === "knee")).toBe(true);
    expect((await readWeekPlan(p!))?.days).toEqual([0, 3, 5]);
    expect(readDraft()).toBeNull();
    expect(readPendingReminder()).toBeNull();
  });

  test("each step stays put until its answer is valid", () => {
    const u = render(() => <OnboardingScreen />);
    click(u, "Let's set you up");
    click(u, "Next");
    expect(u.getByText("Add a name")).toBeTruthy();
    type(u, "Name", "Sari");
    click(u, "Next");
    click(u, "Next");
    expect(u.getByText("Pick one")).toBeTruthy();
    click(u, "Male");
    click(u, "Next");
    type(u, "Birth year", String(new Date().getFullYear() - 16));
    click(u, "Next");
    expect(u.getByText("This app is for adults, so check the year")).toBeTruthy();
    expect(heading(u)).toBe("Birth year");
  });

  test("week needs at least one day", () => {
    const u = render(() => <OnboardingScreen />);
    walk(u);
    for (let i = 0; i < 4; i++) click(u, "Back");
    expect(heading(u)).toBe("Your week");
    click(u, "Mon");
    click(u, "Thu");
    click(u, "Sat");
    click(u, "Next");
    expect(u.getByText("Pick at least one day")).toBeTruthy();
  });

  test("Back keeps earlier answers", () => {
    const u = render(() => <OnboardingScreen />);
    click(u, "Let's set you up");
    type(u, "Name", "Sari");
    click(u, "Next");
    click(u, "Female");
    click(u, "Next");
    click(u, "Back");
    expect(u.getByRole("button", { name: "Female" }).getAttribute("aria-pressed")).toBe("true");
    click(u, "Back");
    expect((u.getByLabelText("Name") as HTMLInputElement).value).toBe("Sari");
  });

  test("pregnant toggle only for Female", () => {
    const u = render(() => <OnboardingScreen />);
    click(u, "Let's set you up");
    type(u, "Name", "Sari");
    click(u, "Next");
    click(u, "Male");
    expect(u.queryByLabelText("Pregnant or breastfeeding")).toBeNull();
    click(u, "Female");
    expect((u.getByLabelText("Pregnant or breastfeeding") as HTMLInputElement).checked).toBe(false);
  });

  test("recommended level is preselected for the picked sex", () => {
    const u = render(() => <OnboardingScreen />);
    walk(u, { sex: "Male" });
    click(u, "Back");
    click(u, "Back");
    click(u, "Back");
    expect(heading(u)).toBe("Where are you starting?");
    const radios = u.getAllByRole("radio") as HTMLInputElement[];
    expect(radios.find((r) => r.checked)?.closest("label")?.textContent).toContain("Recommended");
  });

  test("closing halfway resumes at the same step with answers kept", () => {
    const first = render(() => <OnboardingScreen />);
    click(first, "Let's set you up");
    type(first, "Name", "Sari");
    click(first, "Next");
    click(first, "Female");
    click(first, "Next");
    first.unmount();
    const again = render(() => <OnboardingScreen />);
    expect(heading(again)).toBe("Birth year");
    click(again, "Back");
    expect(again.getByRole("button", { name: "Female" }).getAttribute("aria-pressed")).toBe("true");
  });

  test("a reminder picked as a guest is kept for after sign-in", async () => {
    const onDone = vi.fn();
    const u = render(() => <OnboardingScreen onDone={onDone} />);
    walk(u, { remind: true });
    click(u, "Let's go");
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(readPendingReminder()).toBe(18);
  });
});
