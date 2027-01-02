import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { db } from "../../data/db";
import { list } from "../../data/repo";
import { hasScreening, readTraining } from "../session/history";
import { readWeekPlan } from "../progress/weekPlan";
import { OnboardingScreen } from "./OnboardingScreen";
import { AVATARS } from "../../content/avatars";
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
/** Fills everything that is required. */
function fill(u: Utils, sex: "Male" | "Female" = "Female") {
  type(u, "Nickname", "Sari");
  type(u, "Birth year", "1993");
  type(u, "Height (cm)", "155");
  type(u, "Weight (kg)", "62");
  click(u, sex);
  click(u, "Gym");
  for (const day of ["Mon", "Thu", "Sat"]) click(u, day);
}
const pressed = (u: Utils, name: string) => u.getByRole("button", { name }).getAttribute("aria-pressed");

describe("onboarding", () => {
  test("every question is on one page, with no partner talk", () => {
    const u = render(() => <OnboardingScreen />);
    expect(u.getByRole("heading", { level: 1 }).textContent).toBe("Your throne is waiting");
    for (const label of ["Nickname", "Birth year", "Height (cm)", "Weight (kg)", "Remind me at", "3rd workout treat"]) expect(u.getByLabelText(label), label).toBeTruthy();
    for (const name of ["Sex", "Your side quests", "Training days (optional)", "Anything we should know about?"]) expect(u.getByRole("group", { name }), name).toBeTruthy();
    expect(u.getByText("This app gives general guidance. It isn't medical advice.")).toBeTruthy();
    expect(u.getByText(/People can find you by nickname\. Friends you accept see your sessions/)).toBeTruthy();
    expect(u.queryByText(/partner|household|share/i)).toBeNull();
  });

  test("the avatar walks to the next open stop, flags stay behind, and it ends at the throne (FB-076)", () => {
    const u = render(() => <OnboardingScreen />);
    const stops = () => [...u.container.querySelectorAll("[data-stop]")].map((el) => el.getAttribute("data-stop"));
    const atThrone = () => u.container.querySelector("[data-arrived]") !== null;
    expect(stops()).toEqual(["here", "ahead", "ahead", "ahead"]);
    type(u, "Nickname", "Sari");
    type(u, "Birth year", String(new Date().getFullYear() - 16));
    expect(stops()[0]).toBe("here");
    type(u, "Birth year", "1993");
    expect(stops()).toEqual(["done", "here", "ahead", "ahead"]);
    type(u, "Height (cm)", "155");
    type(u, "Weight (kg)", "62");
    click(u, "Female");
    expect(stops()).toEqual(["done", "done", "here", "ahead"]);
    click(u, "Mon");
    expect(stops()[2]).toBe("here");
    click(u, "Padel");
    expect(atThrone()).toBe(false);
    type(u, "3rd workout treat", "New socks");
    expect(stops()).toEqual(["done", "done", "done", "done"]);
    expect(atThrone()).toBe(true);
    expect(u.queryAllByRole("alert")).toEqual([]);
    expect(u.getByText("First crown: 1 workout")).toBeTruthy();
    expect(u.queryByText(/king|queen/i)).toBeNull();
  });

  test("an avatar picked on the page is saved with the profile", async () => {
    const onDone = vi.fn();
    const u = render(() => <OnboardingScreen onDone={onDone} />);
    fill(u);
    expect(pressed(u, "Use the first letter")).toBe("true");
    click(u, AVATARS[0]!.label);
    expect(pressed(u, AVATARS[0]!.label)).toBe("true");
    click(u, "Let's go");
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    const [p] = await list("profiles");
    expect(p!.avatar).toBe(AVATARS[0]!.id);
  });

  test("one tap saves profile, screening and this week's plan", async () => {
    const onDone = vi.fn();
    const u = render(() => <OnboardingScreen onDone={onDone} />);
    fill(u);
    click(u, "Knee problems");
    click(u, "Let's go");
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    const [p] = await list("profiles");
    expect(p).toMatchObject({ display_name: "Sari", sex: "F", birth_year: 1993, height_cm: 155, weight_kg: 62, sessions_per_week: 3, share_with_partner: false });
    expect(p!.level).toBe("starting");
    const t = await readTraining(p!.id);
    expect(hasScreening(t)).toBe(true);
    expect(t.pains.some((x) => x.area === "knee")).toBe(true);
    expect((await readWeekPlan(p!))?.days).toEqual([0, 3, 5]);
    expect(readDraft()).toEqual({});
    expect(readPendingReminder()).toBeNull();
  });

  test("an empty page says what is missing, saves nothing and goes to the first gap", async () => {
    const onDone = vi.fn();
    const u = render(() => <OnboardingScreen onDone={onDone} />);
    click(u, "Let's go");
    for (const message of ["Add a nickname", "Add your birth year", "Add your height", "Add your weight", "Pick one", "Pick at least one"]) expect(u.getByText(message), message).toBeTruthy();
    expect(u.queryByText("Pick your experience")).toBeNull();
    expect(document.activeElement).toBe(u.getByLabelText("Nickname"));
    expect(onDone).not.toHaveBeenCalled();
    expect(await list("profiles")).toEqual([]);
    type(u, "Nickname", "Sari");
    expect(u.queryByText("Add a nickname")).toBeNull();
    expect(u.getByText("Pick one")).toBeTruthy();
  });

  test("no training days: 2 a week, no plan, and the reminder says it needs days", async () => {
    const onDone = vi.fn();
    const u = render(() => <OnboardingScreen onDone={onDone} />);
    fill(u);
    for (const day of ["Mon", "Thu", "Sat"]) click(u, day);
    expect(u.getByText(/No routine yet\?/)).toBeTruthy();
    fireEvent.change(u.getByLabelText("Remind me at"), { target: { value: "18" } });
    flush();
    expect(u.getByText(/Reminders come on your training days/)).toBeTruthy();
    click(u, "Let's go");
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    const [p] = await list("profiles");
    expect(p!.sessions_per_week).toBe(2);
    expect(await readWeekPlan(p!)).toBeNull();
  });

  test("under 18 stays on the page and says why", async () => {
    const u = render(() => <OnboardingScreen />);
    fill(u);
    type(u, "Birth year", String(new Date().getFullYear() - 16));
    click(u, "Let's go");
    expect(u.getByText("This app is for adults, so check the year")).toBeTruthy();
    expect(await list("profiles")).toEqual([]);
  });

  test("pregnant toggle only for Female", () => {
    const u = render(() => <OnboardingScreen />);
    expect(u.queryByLabelText("Pregnant or breastfeeding")).toBeNull();
    click(u, "Male");
    expect(u.queryByLabelText("Pregnant or breastfeeding")).toBeNull();
    click(u, "Female");
    expect((u.getByLabelText("Pregnant or breastfeeding") as HTMLInputElement).checked).toBe(false);
  });

  test("the level follows the recommendation until another is picked", () => {
    const u = render(() => <OnboardingScreen />);
    click(u, "Gym");
    click(u, "Male");
    expect(pressed(u, "Getting steady")).toBe("true");
    expect(u.getByText("Recommended")).toBeTruthy();
    click(u, "Female");
    expect(pressed(u, "Just starting")).toBe("true");
    click(u, "Going strong");
    expect(u.queryByText("Recommended")).toBeNull();
    click(u, "Male");
    expect(pressed(u, "Going strong")).toBe("true");
  });

  test("sports only: no gym level asked, and the picks are saved (FB-077)", async () => {
    const onDone = vi.fn();
    const u = render(() => <OnboardingScreen onDone={onDone} />);
    expect(u.queryByRole("group", { name: "Your experience" })).toBeNull();
    fill(u, "Male");
    expect(u.getByRole("group", { name: "Your experience" })).toBeTruthy();
    click(u, "Gym");
    expect(u.queryByRole("group", { name: "Your experience" })).toBeNull();
    click(u, "Let's go");
    expect(u.getByText("Pick at least one")).toBeTruthy();
    expect(onDone).not.toHaveBeenCalled();
    click(u, "Swimming");
    click(u, "Padel");
    expect(u.queryByText("Pick at least one")).toBeNull();
    click(u, "Let's go");
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect((await list("profiles"))[0]).toMatchObject({ side_quests: ["padel", "swimming"], level: "steady", tier: "tier_1" });
  });

  test("closing halfway keeps the answers", () => {
    const first = render(() => <OnboardingScreen />);
    type(first, "Nickname", "Sari");
    type(first, "Birth year", "19x");
    click(first, "Female");
    click(first, "Mon");
    first.unmount();
    const again = render(() => <OnboardingScreen />);
    expect((again.getByLabelText("Nickname") as HTMLInputElement).value).toBe("Sari");
    expect((again.getByLabelText("Birth year") as HTMLInputElement).value).toBe("");
    expect(pressed(again, "Female")).toBe("true");
    expect(pressed(again, "Mon")).toBe("true");
  });

  test("answers from the older step-by-step onboarding are kept", () => {
    localStorage.setItem("lo-siento:onboarding", JSON.stringify({ step: "week", answers: { display_name: "Sari", sex: "F", height_cm: 155 } }));
    const u = render(() => <OnboardingScreen />);
    expect((u.getByLabelText("Nickname") as HTMLInputElement).value).toBe("Sari");
    expect((u.getByLabelText("Height (cm)") as HTMLInputElement).value).toBe("155");
    expect(pressed(u, "Female")).toBe("true");
  });

  test("a reminder picked as a guest is kept for after sign-in", async () => {
    const onDone = vi.fn();
    const u = render(() => <OnboardingScreen onDone={onDone} />);
    fill(u);
    fireEvent.change(u.getByLabelText("Remind me at"), { target: { value: "18" } });
    flush();
    expect(u.getByText(/Reminders start once you sign in/)).toBeTruthy();
    click(u, "Let's go");
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(readPendingReminder()).toBe(18);
  });
});
