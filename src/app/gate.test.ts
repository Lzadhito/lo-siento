import { describe, expect, test } from "vitest";
import { gate, type GateInput } from "./gate";

const g = (over: Partial<GateInput>) => gate({ loading: false, hasProfile: false, path: "/", signingIn: false, loginFirst: false, choosing: false, ...over });

describe("gate", () => {
  test("nobody here yet: setup", () => {
    expect(g({})).toEqual({ show: false, to: "/setup" });
    expect(g({ path: "/setup" })).toEqual({ show: true });
  });
  test("an account whose data hasn't arrived goes to login, not setup", () => {
    expect(g({ loginFirst: true })).toEqual({ show: false, to: "/login" });
  });
  test("skipping the wait still allows setup", () => expect(g({ loginFirst: true, path: "/setup" })).toEqual({ show: true }));
  test("a restored profile leaves setup for Home", () => expect(g({ hasProfile: true, path: "/setup" }).to).toBe("/"));
  test("login is open to everyone and handles its own next step", () => {
    expect(g({ path: "/login" })).toEqual({ show: true });
    expect(g({ path: "/login", hasProfile: true })).toEqual({ show: true });
  });
  test("a choice between two sets of data opens from Home, never from the middle of something", () => {
    expect(g({ hasProfile: true, choosing: true })).toEqual({ show: false, to: "/login" });
    expect(g({ hasProfile: true, choosing: true, path: "/session" })).toEqual({ show: true });
  });
  test("coming back from Google waits instead of wiping the URL", () => expect(g({ signingIn: true })).toEqual({ show: false }));
  test("waits for the phone's own data", () => expect(g({ loading: true })).toEqual({ show: false }));
});
