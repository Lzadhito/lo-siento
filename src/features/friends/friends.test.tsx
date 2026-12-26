import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { FriendsBody } from "./FriendsScreen";
import * as copy from "./copy";

const base = {
  user_id: "me", household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
const now = () => new Date("2026-12-20T05:00:00Z"); // noon in Jakarta
const click = (el: HTMLElement) => {
  fireEvent.click(el);
  flush();
};
const friend = (user_id: string, display_name: string, status: "active" | "pending" = "active") => ({ friendship_id: `f-${user_id}`, user_id, display_name, status, since: "x" });
const item = { session_id: "s1", user_id: "bo", display_name: "Bo", template: "A", variant: "short", finished_at: "2026-12-20T02:00:00Z", exercises: 4, sets: 12 };

async function renderBody(over: Partial<Profile> = {}, act = vi.fn(async () => true)) {
  const p = await create("profiles", { ...base, ...over });
  const u = render(() => <FriendsBody me="me" profile={p} act={act} now={now} />);
  return { u, act, p };
}

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
});

describe("friends page", () => {
  test("signed out (no server in tests): explains instead of showing anything", async () => {
    await create("profiles", base);
    const u = render(() => <App Router={createAppRouter(memoryHistory("/friends"))} />);
    expect(await u.findByText(copy.notConfigured)).toBeTruthy();
  });

  test("old partner links land on Friends", async () => {
    await create("profiles", base);
    const u = render(() => <App Router={createAppRouter(memoryHistory("/partner"))} />);
    expect(await u.findByRole("heading", { name: copy.title })).toBeTruthy();
  });

  test("private by default: a note, the switch off, and it can be turned on", async () => {
    const { u } = await renderBody();
    expect(await u.findByText(copy.privateNote)).toBeTruthy();
    const toggle = u.getByRole("checkbox", { name: copy.shareLabel }) as HTMLInputElement;
    expect(toggle.checked).toBe(false);
    expect(u.getByText(copy.ownerLimit)).toBeTruthy();
    click(toggle);
    await waitFor(async () => expect((await list("profiles"))[0]!.share_with_friends).toBe(true));
  });

  test("friends show the avatar they picked, in the list and the feed (FB-051)", async () => {
    await db.friend_list.bulkPut([{ ...friend("bo", "Bo"), avatar: "panda" }, friend("cy", "Cy")]);
    await db.friend_feed.put(item);
    const { u } = await renderBody();
    await u.findByText("Cy");
    await waitFor(() => expect(u.container.querySelectorAll('img[src="/avatars/panda.svg"]').length).toBe(2));
    expect(u.getByText("C")).toBeTruthy(); // nothing picked: the first letter
  });

  test("feed shows safe facts with soft time, and a cheer is saved offline", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    await db.friend_feed.put(item);
    const { u } = await renderBody({ share_with_friends: true });
    expect(await u.findByText("Session A (30 min) · 4 exercises · 12 sets")).toBeTruthy();
    expect(u.getByText(/3 h ago/)).toBeTruthy();
    expect(u.queryByText(/kg/)).toBeNull();
    click(u.getByRole("button", { name: "Cheer 💪" }));
    await waitFor(async () => expect(await list("reactions")).toMatchObject([{ from_user: "me", to_user: "bo", session_id: "s1", emoji: "💪" }]));
    expect(await u.findByLabelText("Your cheer")).toBeTruthy();
    expect((await db.outbox.toArray()).some((o) => o.table === "reactions")).toBe(true);
  });

  test("feed never shows someone who isn't an active friend", async () => {
    await db.friend_list.put(friend("bo", "Bo", "pending"));
    await db.friend_feed.put(item);
    const { u } = await renderBody();
    expect(await u.findByText(copy.feedEmpty)).toBeTruthy();
  });

  test("poke once a day, offline, from the fixed lines", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    const { u } = await renderBody();
    click(await u.findByRole("button", { name: "Poke Bo" }));
    await waitFor(async () => expect(await list("pokes")).toHaveLength(1));
    const [p] = await list("pokes");
    expect(p).toMatchObject({ from_user: "me", to_user: "bo", day: "2026-12-20" });
    expect(copy.POKE_LINES[p!.line_id]).toBeTruthy();
    expect(await u.findByText(copy.pokedToday)).toBeTruthy();
    expect((u.getByRole("button", { name: "Poke Bo" }) as HTMLButtonElement).disabled).toBe(true);
  });

  test("pokes for me show the friend's name and line", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    await db.pokes.put({ id: "k", from_user: "bo", to_user: "me", line_id: 2, day: "2026-12-20", created_at: "2026-12-20T01:00:00Z", updated_at: "x", deleted_at: null });
    const { u } = await renderBody();
    expect(await u.findByText(copy.pokeFrom("Bo", copy.POKE_LINES[2]))).toBeTruthy();
  });

  test("requests: accept goes to the server", async () => {
    await db.friend_list.put(friend("cy", "Cy", "pending"));
    const { u, act } = await renderBody();
    click(await u.findByRole("button", { name: "Accept" }));
    await waitFor(() => expect(act).toHaveBeenCalledWith({ kind: "respond", id: "f-cy", accept: true }));
  });

  test("unfriend asks for a second tap", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    const { u, act } = await renderBody();
    const btn = await u.findByRole("button", { name: "Unfriend Bo" });
    click(btn);
    expect(act).not.toHaveBeenCalled();
    expect(u.getByText(copy.unfriendConfirm)).toBeTruthy();
    click(btn);
    await waitFor(() => expect(act).toHaveBeenCalledWith({ kind: "unfriend", id: "f-bo" }));
  });

  test("invite by email, then a calm note", async () => {
    const { u, act } = await renderBody();
    const input = (await u.findByLabelText("Friend's email")) as HTMLInputElement;
    fireEvent.input(input, { target: { value: "cy@example.com" } });
    flush();
    click(u.getByRole("button", { name: "Invite" }));
    await waitFor(() => expect(act).toHaveBeenCalledWith({ kind: "invite", email: "cy@example.com" }));
    expect(await u.findByText(copy.invited)).toBeTruthy();
  });

  test("open invites can be cancelled", async () => {
    await db.friend_invites.put({ id: "i1", email: "cy@example.com", created_at: "x", expires_at: "y" });
    const { u, act } = await renderBody();
    click(await u.findByRole("button", { name: "Cancel invite to cy@example.com" }));
    await waitFor(() => expect(act).toHaveBeenCalledWith({ kind: "cancel", id: "i1" }));
  });
});

test("friends copy never judges or counts time away", () => {
  const banned = /\b(fail|failed|debt|missed|lazy|behind|slacking|streak|skip|excuse|ago)\b/i;
  const strings = Object.values(copy).flatMap((v) => (typeof v === "string" ? [v] : Array.isArray(v) ? v : typeof v === "function" ? [String((v as (a: string, b: string) => string)("Bo", "hi"))] : []));
  for (const s of strings) expect(s, s).not.toMatch(banned);
});
