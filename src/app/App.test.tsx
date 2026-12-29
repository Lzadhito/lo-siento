import { render } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../data/db";
import { create, list } from "../data/repo";
import { startSession } from "../features/session/actions";
import { App } from "./App";
import { initial } from "./Avatar";
import { fireEvent } from "@solidjs/testing-library";
import { createAppRouter } from "./router";
import type { InstallPrompt } from "./install";

function renderAt(path: string) {
  return render(() => <App Router={createAppRouter(memoryHistory(path))} />);
}

const offer: InstallPrompt = { mode: () => "ios", install: async () => {}, dismiss: () => {} };
function renderWithInstall(path: string) {
  return render(() => <App Router={createAppRouter(memoryHistory(path))} install={offer} />);
}

const profile = {
  user_id: null,
  household_id: null,
  display_name: "Rina",
  sex: "F" as const,
  birth_year: 1993,
  height_cm: 153,
  weight_kg: 65,
  activity_factor: 1.375,
  sessions_per_week: 2,
  is_pregnant_or_breastfeeding: false,
  share_with_partner: false,
};

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
});

describe("with a profile", () => {
  beforeEach(async () => {
    await create("profiles", profile);
  });

  test.each([
    ["/", "Side Quest"],
    ["/today", "Today's session"],
    ["/progress", "Profile"],
    ["/profile", "Profile"],
    ["/settings", "Settings"],
    ["/nope/nothing", "Nothing here"],
  ])("%s shows %s", async (path, heading) => {
    const { findByRole } = renderAt(path);
    expect(await findByRole("heading", { name: heading })).toBeTruthy();
  });

  test("the install toast shows on Home only", async () => {
    const home = renderWithInstall("/");
    expect(await home.findByText("Add to Home Screen")).toBeTruthy();
    home.unmount();
    const today = renderWithInstall("/today");
    await today.findByRole("heading", { name: "Today's session" });
    expect(today.queryByText("Add to Home Screen")).toBeNull();
  });

  test("Home and Food are top tabs, the bottom bar has Journey and Friends, current ones marked", async () => {
    const { findByRole } = renderAt("/food");
    const hrefs = (nav: HTMLElement, marked = "") => Array.from(nav.querySelectorAll(`a${marked}`)).map((a) => a.getAttribute("href"));
    const tabs = await findByRole("navigation", { name: "Journey" });
    expect(hrefs(tabs)).toEqual(["/", "/food"]);
    expect(hrefs(tabs, ".tab-active")).toEqual(["/food"]);
    const bar = await findByRole("navigation", { name: "Main" });
    expect(hrefs(bar)).toEqual(["/", "/friends"]);
    expect(hrefs(bar, "[aria-current]")).toEqual(["/"]);
  });

  test("the avatar shows the first letter and opens a menu with Profile and Settings", async () => {
    const { findByRole, getByRole } = renderAt("/");
    const avatar = await findByRole("button", { name: "Profile and settings" });
    expect(avatar.textContent?.trim()).toBe("R");
    const menu = avatar.closest("details")!;
    expect(menu.open).toBe(false);
    fireEvent.click(avatar);
    expect(menu.open).toBe(true);
    expect(getByRole("link", { name: "Profile" }).getAttribute("href")).toBe("/profile");
    const settings = getByRole("link", { name: "Settings" });
    expect(settings.getAttribute("href")).toBe("/settings");
    fireEvent.click(settings);
    expect(menu.open).toBe(false);
  });

  test("tapping outside closes the avatar menu", async () => {
    const { findByRole } = renderAt("/");
    const avatar = await findByRole("button", { name: "Profile and settings" });
    const menu = avatar.closest("details")!;
    fireEvent.click(avatar);
    expect(menu.open).toBe(true);
    fireEvent.pointerDown(document.body);
    expect(menu.open).toBe(false);
  });

  test("the avatar steps aside during a session", async () => {
    // Without an open session /session goes to /today, so start one first.
    const p = (await list("profiles"))[0]!;
    await startSession(p, "A", false);
    const { findByRole, queryByRole } = renderAt("/session");
    await findByRole("heading", { name: "Warm-up, 5 minutes" });
    expect(queryByRole("button", { name: "Profile and settings" })).toBeNull();
  });

  test("settings page holds account and sharing", async () => {
    const { findByRole } = renderAt("/settings");
    expect(await findByRole("heading", { name: "Settings" })).toBeTruthy();
    expect(await findByRole("checkbox", { name: /Share button after a session/ })).toBeTruthy();
  });

  test("setup is skipped when a profile exists", async () => {
    const { findByRole } = renderAt("/setup");
    expect(await findByRole("heading", { name: "Side Quest" })).toBeTruthy();
  });
});

describe("without a profile", () => {
  test.each(["/", "/profile", "/settings"])("%s shows the landing page in a browser, with no main tabs", async (path) => {
    const { findByRole, queryByRole } = renderAt(path);
    expect(await findByRole("heading", { name: "Watch yourself level up" })).toBeTruthy();
    expect(queryByRole("navigation", { name: "Main" })).toBeNull();
    expect(queryByRole("button", { name: "Profile and settings" })).toBeNull();
  });

  test("setup asks for a name and offers no fixed people", async () => {
    localStorage.clear();
    const { findByRole, findByLabelText, queryByRole } = renderAt("/setup");
    expect(((await findByLabelText("Nickname")) as HTMLInputElement).value).toBe("");
    expect(queryByRole("button", { name: /dito|wife|not me/i })).toBeNull();
  });
});

test("avatar initial falls back to a dot without a name", () => {
  expect(initial("  budi")).toBe("B");
  expect(initial("")).toBe("·");
  expect(initial(undefined)).toBe("·");
});

describe("without a profile", () => {
  test("the install toast stays off the setup screen", async () => {
    const { findByText, queryByText } = renderWithInstall("/setup");
    await findByText("Who goes there?");
    expect(queryByText("Add to Home Screen")).toBeNull();
  });
});
