import { afterEach, describe, expect, it, vi } from "vitest";
const init = vi.hoisted(() => vi.fn());
vi.mock("posthog-js", () => ({ default: { init, capture: vi.fn() } }));
import { ANALYTICS_OPT_OUT_KEY, cleanPath, startAnalytics } from "./analytics";

afterEach(() => localStorage.clear());

describe("cleanPath", () => {
  it("hides ids", () => {
    expect(cleanPath("/friends/abc-123")).toBe("/friends/:id");
    expect(cleanPath("/friends/workout/abc-123")).toBe("/friends/workout/:id");
  });
  it("keeps plain routes", () => {
    expect(cleanPath("/food")).toBe("/food");
    expect(cleanPath("/friends")).toBe("/friends");
    expect(cleanPath("/friends/train")).toBe("/friends/train");
  });
});

describe("startAnalytics", () => {
  it("does nothing without an id", () => {
    startAnalytics(undefined, true);
    expect(init).not.toHaveBeenCalled();
  });
  it("does nothing outside production", () => {
    startAnalytics("site-id", false);
    expect(init).not.toHaveBeenCalled();
  });
  it("stays off on a device the owner opted out", () => {
    localStorage.setItem(ANALYTICS_OPT_OUT_KEY, "1");
    startAnalytics("site-id", true);
    expect(init).not.toHaveBeenCalled();
  });
  it("loads once, after idle, with an id in production", async () => {
    startAnalytics("site-id", true);
    startAnalytics("site-id", true);
    await vi.waitFor(() => expect(init).toHaveBeenCalledTimes(1), { timeout: 4000 });
    expect(init.mock.calls[0]![0]).toBe("site-id");
    expect(init.mock.calls[0]![1]).toMatchObject({ autocapture: false, disable_session_recording: true });
  });
});

describe("opt-out param", () => {
  it("?analytics=off stores the opt-out, ?analytics=on removes it", async () => {
    vi.resetModules();
    const { startAnalytics: start, ANALYTICS_OPT_OUT_KEY: key } = await import("./analytics");
    window.history.replaceState(null, "", "/?analytics=off");
    start("site-id", true);
    expect(localStorage.getItem(key)).toBe("1");
    window.history.replaceState(null, "", "/?analytics=on");
    start("site-id", true);
    expect(localStorage.getItem(key)).toBeNull();
    window.history.replaceState(null, "", "/");
  });
});
