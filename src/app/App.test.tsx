import { render } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../data/db";
import { create } from "../data/repo";
import { App } from "./App";
import { initial } from "./Layout";
import { createAppRouter } from "./router";

function renderAt(path: string) {
  return render(() => <App Router={createAppRouter(memoryHistory(path))} />);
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
    ["/", "Lo Siento"],
    ["/profile", "Profile"],
    ["/settings", "Profile"],
    ["/nope/nothing", "Nothing here"],
  ])("%s shows %s", async (path, heading) => {
    const { findByRole } = renderAt(path);
    expect(await findByRole("heading", { name: heading })).toBeTruthy();
  });

  test("dock has three tabs and marks the current one", async () => {
    const { findByRole } = renderAt("/food");
    const nav = await findByRole("navigation", { name: "Main" });
    const links = Array.from(nav.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    expect(links).toEqual(["/", "/food", "/progress"]);
    expect(nav.querySelector('a[aria-current="page"]')?.getAttribute("href")).toBe("/food");
  });

  test("the avatar at the top shows the first letter and opens profile and settings", async () => {
    const { findByRole } = renderAt("/");
    const avatar = await findByRole("link", { name: "Profile and settings" });
    expect(avatar.getAttribute("href")).toBe("/profile");
    expect(avatar.textContent?.trim()).toBe("R");
  });

  test("the avatar steps aside during a session", async () => {
    const { findByRole, queryByRole } = renderAt("/session");
    await findByRole("navigation", { name: "Main" });
    expect(queryByRole("link", { name: "Profile and settings" })).toBeNull();
  });

  test("profile page holds the settings too", async () => {
    const { findByRole } = renderAt("/profile");
    expect(await findByRole("heading", { name: "Profile" })).toBeTruthy();
    expect(await findByRole("heading", { name: "Settings" })).toBeTruthy();
    expect(await findByRole("checkbox", { name: /Share button after a session/ })).toBeTruthy();
  });

  test("setup is skipped when a profile exists", async () => {
    const { findByRole } = renderAt("/setup");
    expect(await findByRole("heading", { name: "Lo Siento" })).toBeTruthy();
  });
});

describe("without a profile", () => {
  test.each(["/", "/profile", "/settings"])("%s sends you to setup, with no dock", async (path) => {
    const { findByRole, queryByRole } = renderAt(path);
    expect(await findByRole("heading", { name: "Who is using this phone?" })).toBeTruthy();
    expect(queryByRole("navigation", { name: "Main" })).toBeNull();
    expect(queryByRole("link", { name: "Profile and settings" })).toBeNull();
  });

  test("setup asks for a name and offers no fixed people", async () => {
    const { findByLabelText, queryByRole } = renderAt("/setup");
    expect(((await findByLabelText("Name")) as HTMLInputElement).value).toBe("");
    expect(queryByRole("button", { name: /dito|wife|not me/i })).toBeNull();
  });
});

test("avatar initial falls back to a dot without a name", () => {
  expect(initial("  budi")).toBe("B");
  expect(initial("")).toBe("·");
  expect(initial(undefined)).toBe("·");
});
