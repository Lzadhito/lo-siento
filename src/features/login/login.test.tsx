import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { createSignal, flush } from "solid-js";
import { beforeEach, describe, expect, test, vi } from "vitest";
import type { SyncState } from "../../data/syncRunner";

const m = vi.hoisted(() => ({ signIn: vi.fn(), syncNow: vi.fn(), deleteAccount: vi.fn(), state: (() => ({})) as () => object, waiting: false, problem: null as string | null, started: false }));
vi.mock("../../data/supabase", () => ({ supabase: {}, supabaseApi: vi.fn(), supabaseEstimator: vi.fn() }));
vi.mock("../../data/syncRunner", () => ({ signIn: m.signIn, syncNow: m.syncNow, deleteAccount: m.deleteAccount, signOut: vi.fn(), syncState: () => m.state(), awaitingRestore: () => m.waiting }));
vi.mock("../../data/authReturn", () => ({
  cameBackFromGoogle: false,
  signInProblem: () => m.problem,
  takeSignInProblem: () => {
    const p = m.problem;
    m.problem = null;
    return p;
  },
  signInStarted: () => m.started,
  clearSignInStarted: () => void (m.started = false),
}));

const { App } = await import("../../app/App");
const { createAppRouter } = await import("../../app/router");
const { db } = await import("../../data/db");
const { create } = await import("../../data/repo");
const copy = await import("./copy");

const base: SyncState = { ready: true, signedIn: false, email: null, userId: null, restored: false, lastSync: null, error: null, left: 0 };
let set: (p: Partial<SyncState>) => void;
const renderAt = (path: string) => render(() => <App Router={createAppRouter(memoryHistory(path))} />);
const addProfile = () =>
  create("profiles", {
    user_id: "u1", household_id: null, display_name: "Sam", sex: "M", birth_year: 1990, height_cm: 167, weight_kg: 76,
    activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
  });
const online = (v: boolean) => Object.defineProperty(navigator, "onLine", { configurable: true, value: v });

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  localStorage.clear();
  vi.clearAllMocks();
  const [s, setS] = createSignal<SyncState>(base);
  m.state = s;
  set = (p) => {
    setS((x) => ({ ...x, ...p }));
    flush();
  };
  Object.assign(m, { waiting: false, problem: null, started: false });
  online(true);
});

describe("login screen", () => {
  test("opens without a profile, signs in with Google, or goes on to setup", async () => {
    const u = renderAt("/login");
    fireEvent.click(await u.findByRole("button", { name: copy.google }));
    expect(m.signIn).toHaveBeenCalled();
    expect(u.getByRole("link", { name: copy.guest }).getAttribute("href")).toBe("/setup");
    expect(u.queryByRole("navigation", { name: "Main" })).toBeNull();
  });

  test.each(["cancelled", "other", "offline"] as const)("shows a friendly message: %s", async (p) => {
    m.problem = p;
    const u = renderAt("/");
    expect(await u.findByText(copy.problems[p])).toBeTruthy();
    expect(u.getByRole("button", { name: copy.google })).toBeTruthy();
  });

  test("coming back without finishing says so", async () => {
    m.started = true;
    const u = renderAt("/login");
    expect(await u.findByText(copy.problems.cancelled)).toBeTruthy();
  });

  test("no signal: says so and stays here", async () => {
    online(false);
    const u = renderAt("/login");
    fireEvent.click(await u.findByRole("button", { name: copy.google }));
    expect(await u.findByText(copy.problems.offline)).toBeTruthy();
    expect(m.signIn).not.toHaveBeenCalled();
  });
});

describe("after sign-in", () => {
  test("a returning person on an empty phone waits for their data, then lands on Home, never in setup", async () => {
    m.waiting = true;
    set({ signedIn: true, userId: "u1" });
    const u = renderAt("/");
    expect(await u.findByRole("heading", { name: copy.restoring })).toBeTruthy();
    await addProfile();
    set({ restored: true });
    expect(await u.findByRole("heading", { name: "Side Quest" })).toBeTruthy();
  });

  test("a brand new account goes to setup", async () => {
    set({ signedIn: true, userId: "u1", restored: true });
    const u = renderAt("/login");
    expect(await u.findByRole("heading", { name: "Your throne is waiting" })).toBeTruthy();
  });

  test("when the data can't be fetched it says it's safe and offers another try, without the raw error", async () => {
    set({ signedIn: true, userId: "u1", error: "PGRST000 boom" });
    const u = renderAt("/login");
    expect(await u.findByText(copy.restoreFailed)).toBeTruthy();
    expect(u.queryByText(/boom/)).toBeNull();
    fireEvent.click(u.getByRole("button", { name: copy.retry }));
    expect(m.syncNow).toHaveBeenCalled();
    expect(u.getByRole("link", { name: copy.skip })).toBeTruthy();
  });
});

describe("delete my account", () => {
  test("needs a second tap, and a failure keeps everything", async () => {
    await addProfile();
    set({ signedIn: true, userId: "u1", restored: true });
    m.deleteAccount.mockResolvedValue(false);
    const u = renderAt("/settings");
    fireEvent.click(await u.findByRole("button", { name: copy.deleteTitle }));
    flush();
    expect(m.deleteAccount).not.toHaveBeenCalled();
    fireEvent.click(u.getByRole("button", { name: copy.deleteConfirm }));
    await waitFor(() => expect(u.getByText(copy.deleteFailed)).toBeTruthy());
    expect(m.deleteAccount).toHaveBeenCalledTimes(1);
    expect(await db.profiles.count()).toBe(1);
  });

  test("a guest has no account to delete", async () => {
    await addProfile();
    const u = renderAt("/settings");
    await u.findByRole("heading", { name: "Settings" });
    expect(u.queryByRole("button", { name: copy.deleteTitle })).toBeNull();
  });
});
