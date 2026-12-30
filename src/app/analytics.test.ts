import { afterEach, describe, expect, it, vi } from "vitest";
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
    expect(document.querySelector('script[src*="cloud.umami.is"]')).toBeNull();
  });
  it("does nothing outside production", () => {
    startAnalytics("site-id", false);
    expect(document.querySelector('script[src*="cloud.umami.is"]')).toBeNull();
  });
  it("stays off on a device the owner opted out", () => {
    localStorage.setItem(ANALYTICS_OPT_OUT_KEY, "1");
    startAnalytics("site-id", true);
    expect(document.querySelector('script[src*="cloud.umami.is"]')).toBeNull();
  });
  it("loads once, after idle, with an id in production", async () => {
    startAnalytics("site-id", true);
    startAnalytics("site-id", true);
    await vi.waitFor(() => expect(document.querySelectorAll('script[src*="cloud.umami.is"]')).toHaveLength(1), { timeout: 4000 });
    expect(document.querySelector<HTMLScriptElement>('script[src*="cloud.umami.is"]')!.dataset.websiteId).toBe("site-id");
  });
});
