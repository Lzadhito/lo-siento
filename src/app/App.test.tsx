import { render } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../data/db";
import { create } from "../data/repo";
import { App } from "./App";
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
    ["/settings", "Settings"],
    ["/nope/nothing", "Nothing here"],
  ])("%s shows %s", async (path, heading) => {
    const { findByRole } = renderAt(path);
    expect(await findByRole("heading", { name: heading })).toBeTruthy();
  });

  test("dock links to the main screens and marks the current one", async () => {
    const { findByRole } = renderAt("/profile");
    const nav = await findByRole("navigation", { name: "Main" });
    const links = Array.from(nav.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    expect(links).toEqual(["/", "/food", "/progress", "/profile", "/settings"]);
    expect(nav.querySelector('a[aria-current="page"]')?.getAttribute("href")).toBe("/profile");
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
  });

  test("setup asks for a name and offers no fixed people", async () => {
    const { findByLabelText, queryByRole } = renderAt("/setup");
    expect(((await findByLabelText("Name")) as HTMLInputElement).value).toBe("");
    expect(queryByRole("button", { name: /dito|wife|not me/i })).toBeNull();
  });
});
