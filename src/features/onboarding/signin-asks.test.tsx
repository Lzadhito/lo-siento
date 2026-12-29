import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test, vi } from "vitest";

// A configured backend, with a guest or signed-in person. Push itself is faked.
const auth = vi.hoisted(() => ({ signedIn: false, signIn: vi.fn(), enablePush: vi.fn(), savePrefs: vi.fn() }));
vi.mock("../../data/supabase", () => ({ supabase: {}, supabaseApi: vi.fn(), supabaseEstimator: vi.fn() }));
vi.mock("../../data/syncRunner", () => ({
  signIn: auth.signIn,
  syncNow: vi.fn(),
  awaitingRestore: () => false,
  deleteAccount: vi.fn(),
  syncState: () => ({ ready: true, restored: auth.signedIn, signedIn: auth.signedIn, userId: auth.signedIn ? "u1" : null, email: null, lastSync: null, error: null, left: 0, choice: null }),
}));
vi.mock("../notify/push", async (orig) => ({
  ...(await orig<typeof import("../notify/push")>()),
  vapidPublicKey: "key",
  pushSupported: () => true,
  enablePush: auth.enablePush,
  readPrefs: vi.fn(async () => null),
  savePrefs: auth.savePrefs,
}));

const { SaveProgressCard } = await import("./SaveProgressCard");
const { PendingReminderCard } = await import("../notify/PendingReminderCard");
const { OnboardingScreen } = await import("./OnboardingScreen");
const { readPendingReminder, savePendingReminder } = await import("./storage");
const { App } = await import("../../app/App");
const { createAppRouter } = await import("../../app/router");
const { memoryHistory } = await import("@solidjs/router");
const { db } = await import("../../data/db");
const { create } = await import("../../data/repo");

beforeEach(() => {
  localStorage.clear();
  auth.signedIn = false;
  vi.clearAllMocks();
});

describe("Save your progress", () => {
  test("a guest sees it and can sign in", () => {
    const u = render(() => <SaveProgressCard />);
    fireEvent.click(u.getByRole("button", { name: "Sign in with Google" }));
    expect(auth.signIn).toHaveBeenCalled();
  });

  test("closing it keeps it closed", () => {
    const u = render(() => <SaveProgressCard />);
    fireEvent.click(u.getByRole("button", { name: "Not now" }));
    flush();
    expect(u.queryByText("Save your progress")).toBeNull();
    u.unmount();
    const again = render(() => <SaveProgressCard />);
    expect(again.queryByText("Save your progress")).toBeNull();
  });

  test("signed in: not shown", () => {
    auth.signedIn = true;
    const u = render(() => <SaveProgressCard />);
    expect(u.queryByText("Save your progress")).toBeNull();
  });
});

describe("Onboarding sign-in link", () => {
  test("opens sign-in and saves no profile", () => {
    const u = render(() => <OnboardingScreen />);
    fireEvent.click(u.getByRole("button", { name: "Have an account? Sign in" }));
    expect(auth.signIn).toHaveBeenCalled();
    expect(u.getByRole("heading", { name: "Your throne is waiting" })).toBeTruthy();
  });
});

describe("reminder picked as a guest", () => {
  test("nothing shows before sign-in", () => {
    savePendingReminder(19);
    const u = render(() => <PendingReminderCard />);
    expect(u.queryByLabelText("Reminders")).toBeNull();
  });

  test("after sign-in, one tap turns it on at the picked hour", async () => {
    auth.signedIn = true;
    auth.enablePush.mockResolvedValue("ok");
    auth.savePrefs.mockResolvedValue(true);
    savePendingReminder(19);
    const u = render(() => <PendingReminderCard />);
    expect(u.getByText("You asked for reminders at 19:00. Turn them on?")).toBeTruthy();
    fireEvent.click(u.getByRole("button", { name: "Turn on reminders" }));
    await waitFor(() => expect(readPendingReminder()).toBeNull());
    expect(auth.savePrefs).toHaveBeenCalledWith({}, "u1", expect.objectContaining({ remind_workout: true, remind_hour: 19 }));
  });

  test("permission refused: stays off, says why, no blame", async () => {
    auth.signedIn = true;
    auth.enablePush.mockResolvedValue("denied");
    savePendingReminder(19);
    const u = render(() => <PendingReminderCard />);
    fireEvent.click(u.getByRole("button", { name: "Turn on reminders" }));
    expect(await u.findByText(/blocked for Side Quest/)).toBeTruthy();
    expect(auth.savePrefs).not.toHaveBeenCalled();
    expect(readPendingReminder()).toBeNull();
  });
});

describe("food estimates for guests", () => {
  test("free-text food says estimates need an account and offers sign-in", async () => {
    await Promise.all([...db.tables].map((t) => t.clear()));
    await create("profiles", {
      user_id: null, household_id: null, display_name: "Sari", sex: "F", birth_year: 1993, height_cm: 155, weight_kg: 62,
      activity_factor: 1.375, sessions_per_week: 3, level: "starting", tier: "tier_2", is_pregnant_or_breastfeeding: false, share_with_partner: false,
    });
    const u = render(() => <App Router={createAppRouter(memoryHistory("/food"))} />);
    expect(await u.findByText(/Estimates need an account/)).toBeTruthy();
    fireEvent.click(u.getByRole("button", { name: "Sign in for estimates" }));
    expect(auth.signIn).toHaveBeenCalled();
  });
});
