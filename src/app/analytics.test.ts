import { afterEach, describe, expect, it } from "vitest";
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
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull();
  });
  it("does nothing outside production", () => {
    startAnalytics("G-TEST", false);
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull();
  });
  it("stays off on a device the owner opted out", () => {
    localStorage.setItem(ANALYTICS_OPT_OUT_KEY, "1");
    startAnalytics("G-TEST", true);
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull();
  });
  it("loads once with an id in production", () => {
    startAnalytics("G-TEST", true);
    startAnalytics("G-TEST", true);
    expect(document.querySelectorAll('script[src*="googletagmanager"]')).toHaveLength(1);
  });
});
