import { render } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { describe, expect, test } from "vitest";
import { App } from "./App";
import { createAppRouter } from "./router";

function renderAt(path: string) {
  return render(() => <App Router={createAppRouter(memoryHistory(path))} />);
}

describe("routes", () => {
  test.each([
    ["/", "Lo Siento"],
    ["/profile", "Profile"],
    ["/settings", "Settings"],
    ["/setup", "Who is using this phone?"],
    ["/nope/nothing", "Nothing here"],
  ])("%s shows %s", (path, heading) => {
    const { getByRole } = renderAt(path);
    expect(getByRole("heading", { name: heading })).toBeTruthy();
  });

  test("dock links to the three main screens and marks the current one", () => {
    const { getByRole } = renderAt("/profile");
    const nav = getByRole("navigation", { name: "Main" });
    const links = Array.from(nav.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    expect(links).toEqual(["/", "/profile", "/settings"]);
    expect(nav.querySelector('a[aria-current="page"]')?.getAttribute("href")).toBe("/profile");
  });

  test("setup screen hides the dock", () => {
    const { queryByRole } = renderAt("/setup");
    expect(queryByRole("navigation", { name: "Main" })).toBeNull();
  });
});
