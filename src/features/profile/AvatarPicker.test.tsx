import { fireEvent, render, waitFor, within } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { AVATARS, avatarSrc } from "../../content/avatars";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";

const base = {
  user_id: null, household_id: null, display_name: "Rani", sex: "F" as const, birth_year: 1993, height_cm: 153, weight_kg: 65,
  activity_factor: 1.375, sessions_per_week: 2, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
const click = (el: HTMLElement) => {
  fireEvent.click(el);
  flush();
};
/** Queries the whole page, because the avatar sheet opens in a Portal outside the app container. */
const openProfile = () => {
  render(() => <App Router={createAppRouter(memoryHistory("/profile?tab=details"))} />);
  return within(document.body);
};

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
});

test("every avatar has its image, and every image is offered", () => {
  const files = Object.keys(import.meta.glob("/public/avatars/*")).map((f) => f.replace(/^\/public/, ""));
  expect(files.sort()).toEqual(AVATARS.map((a) => avatarSrc(a.id)).sort());
});

test("nothing picked or an unknown id has no image", () => {
  for (const id of [undefined, null, "", "dragon-from-next-year"]) expect(avatarSrc(id)).toBeUndefined();
});

describe("picking on Profile", () => {
  test("a tap saves it, queues it for sync, and shows it at the top right without losing typed edits", async () => {
    await create("profiles", base);
    const u = openProfile();
    const name = (await u.findByLabelText("Nickname")) as HTMLInputElement;
    fireEvent.input(name, { target: { value: "Rani K" } });
    click(u.getByRole("button", { name: "Change avatar" }));
    click(await u.findByRole("button", { name: "Fox" }));
    const menu = u.getByRole("button", { name: "Profile and settings" });
    await waitFor(() => expect(menu.querySelector("img")?.getAttribute("src")).toBe("/avatars/fox.svg"));
    expect(u.queryByRole("dialog")).toBeNull();
    expect((u.getByLabelText("Nickname") as HTMLInputElement).value).toBe("Rani K");
    const sent = (await db.outbox.toArray()).map((e) => (e.payload as { avatar?: string }).avatar);
    expect(sent).toContain("fox");
  });

  test("going back to the letter saves null, so the server clears it too", async () => {
    await create("profiles", { ...base, avatar: "owl" });
    const u = openProfile();
    click(await u.findByRole("button", { name: "Change avatar" }));
    expect((await u.findByRole("button", { name: "Owl" })).getAttribute("aria-pressed")).toBe("true");
    click(u.getByRole("button", { name: "First letter of your name" }));
    await waitFor(async () => expect((await list("profiles"))[0]!.avatar).toBeNull());
    await waitFor(() => expect(u.getByRole("button", { name: "Profile and settings" }).textContent?.trim()).toBe("R"));
  });
});
