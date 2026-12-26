import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { FriendProfileBody } from "./FriendProfileScreen";
import { FriendsBody } from "./FriendsScreen";
import * as copy from "./copy";
import { FriendsCardBody } from "./FriendsCard";
import { waitingIds } from "./waiting";
import { seenIds } from "./seen";
import { highFivePayload } from "../../../supabase/functions/_shared/push";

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

const question = (id: string, over: object = {}) => ({ id, from_user: "bo", to_user: "me", line_id: 2, day: "2026-12-20", created_at: "2026-12-20T01:00:00Z", updated_at: "x", deleted_at: null, ...over });

async function renderBody(over: Partial<Profile> = {}, act = vi.fn(async () => true)) {
  const p = await create("profiles", { ...base, ...over });
  const u = render(() => <FriendsBody me="me" profile={p} act={act} now={now} />);
  return { u, act, p };
}

beforeEach(async () => {
  localStorage.clear();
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

  test("Moving today? once a day, offline, then the answer shows in its place", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    const { u } = await renderBody();
    click(await u.findByRole("button", { name: copy.askFriend("Bo") }));
    click(u.getByRole("button", { name: copy.askKinds.walk }));
    await waitFor(async () => expect(await list("pokes")).toHaveLength(1));
    const q = (await list("pokes"))[0]!;
    expect(q).toMatchObject({ from_user: "me", to_user: "bo", day: "2026-12-20", kind: "walk" });
    expect((await db.outbox.toArray()).some((o) => o.table === "pokes")).toBe(true);
    expect(((await u.findByRole("button", { name: copy.askedToday })) as HTMLButtonElement).disabled).toBe(true);
    await db.pokes.update(q.id, { answer: "next" });
    expect(await u.findByText("Bo: Next time 👋")).toBeTruthy();
    await waitFor(() => expect(seenIds("me")).toContain(`answer:${q.id}`)); // Home doesn't repeat it
  });

  test("a friend's question is answered with one tap", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    await db.pokes.put(question("k", { kind: "gym" }));
    const { u } = await renderBody();
    expect(await u.findByText("Gym today?")).toBeTruthy();
    click(u.getByRole("button", { name: "Later today 👍" }));
    expect(await u.findByText("You told Bo: Later today 👍")).toBeTruthy();
    await waitFor(() => expect(u.queryByText("Gym today?")).toBeNull());
    expect((await list("pokes"))[0]).toMatchObject({ answer: "later" });
  });

  test("a poke from an older version reads as a question; yesterday's is gone", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    await db.pokes.bulkPut([question("k"), question("old", { day: "2026-12-19", kind: "gym" })]);
    const { u } = await renderBody();
    expect(await u.findByLabelText(copy.questionFrom("Bo"))).toBeTruthy();
    expect(u.queryByText("Gym today?")).toBeNull();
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

const hand = (id: string, from_user: string, to_user: string, session_id = "mine", emoji = "✋") => ({ id, from_user, to_user, session_id, emoji, created_at: "2026-12-20T03:00:00Z", updated_at: "x", deleted_at: null });

describe("high fives (FB-049)", () => {
  test("a high five is answered with one tap, both hands clap once", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    await db.reactions.put(hand("r1", "bo", "me"));
    const { u } = await renderBody();
    click(await u.findByRole("button", { name: "High five back Bo" }));
    expect(await u.findByText("High five with Bo!")).toBeTruthy();
    expect((await list("reactions")).find((r) => r.from_user === "me")).toMatchObject({ to_user: "bo", session_id: "mine", emoji: "✋" });
    expect(u.queryByLabelText(copy.highFivesTitle)).toBeNull();
    click(u.getByRole("button", { name: copy.clapDone }));
    await waitFor(() => expect(u.queryByText("High five with Bo!")).toBeNull());
    u.unmount();
    const again = render(() => <FriendsCardBody me="me" now={now} />);
    await new Promise((r) => setTimeout(r, 30));
    expect(again.container.textContent).toBe("");
  });

  test("cheers say who sent them", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    await db.reactions.put(hand("r1", "bo", "me", "mine", "🔥"));
    const { u } = await renderBody();
    expect((await u.findByLabelText(copy.cheersTitle)).textContent).toMatch(/🔥\s*Bo/);
  });

  test("opening the page counts requests, questions and high fives as seen, which clears the dot", async () => {
    await db.friend_list.bulkPut([friend("bo", "Bo"), friend("cy", "Cy", "pending")]);
    await db.reactions.put(hand("r1", "bo", "me"));
    await db.pokes.put(question("k"));
    expect(waitingIds(await db.friend_list.toArray(), await db.reactions.toArray(), await db.pokes.toArray(), "me", now()).sort()).toEqual(["f-cy", "k", "r1"]);
    await renderBody();
    await waitFor(() => expect(seenIds("me").sort()).toEqual(["f-cy", "k", "r1"]));
  });

  test("people who already shared are asked about classes once; a no is kept", async () => {
    const { u, p } = await renderBody({ share_with_friends: true });
    expect(await u.findByText(copy.askClasses)).toBeTruthy();
    click(u.getByRole("button", { name: copy.noThanks }));
    await waitFor(async () => expect((await list("profiles"))[0]!.share_classes_with_friends).toBe(false));
    u.unmount();
    const again = render(() => <FriendsBody me="me" profile={{ ...p, share_classes_with_friends: false }} act={async () => true} now={now} />);
    expect(again.queryByText(copy.askClasses)).toBeNull();
    expect((again.getByRole("checkbox", { name: copy.shareClassesLabel }) as HTMLInputElement).checked).toBe(false);
  });

  test("turning sharing on for the first time covers classes and walks", async () => {
    const { u } = await renderBody();
    click(await u.findByRole("checkbox", { name: copy.shareLabel }));
    await waitFor(async () => expect((await list("profiles"))[0]).toMatchObject({ share_with_friends: true, share_classes_with_friends: true }));
  });

  test("Home: one card for the newest workout, sent offline, then the next", async () => {
    await db.friend_list.bulkPut([friend("bo", "Bo"), friend("cy", "Cy")]);
    await db.friend_feed.bulkPut([item, { ...item, session_id: "w", user_id: "cy", display_name: "Cy", kind: "walk", finished_at: "2026-12-20T04:00:00Z" }]);
    const u = render(() => <FriendsCardBody me="me" now={now} />);
    expect(await u.findByText("Cy finished a walk")).toBeTruthy();
    expect(u.queryByText(/Bo finished/)).toBeNull();
    expect(u.getByRole("link", { name: copy.seeRest }).getAttribute("href")).toBe("/friends");
    click(u.getByRole("button", { name: copy.highFive }));
    expect(await u.findByText("Bo finished a workout")).toBeTruthy();
    expect((await db.outbox.toArray()).some((o) => o.table === "reactions")).toBe(true);
    click(u.getByRole("button", { name: "Cheer 🔥" }));
    expect(await u.findByText(copy.sentHighFive("Bo"))).toBeTruthy();
  });

  test("Home: answering from the card claps there", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    await db.reactions.put(hand("r1", "bo", "me"));
    const u = render(() => <FriendsCardBody me="me" now={now} />);
    expect(await u.findByText(copy.gotHighFive("Bo"))).toBeTruthy();
    click(u.getByRole("button", { name: copy.highFiveBack }));
    expect(await u.findByText("High five with Bo!")).toBeTruthy();
  });

  test("Home: a question, then the answer to mine, each gone after one tap", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    await db.pokes.bulkPut([question("k", { kind: "walk" }), question("mine", { from_user: "me", to_user: "bo", answer: "in" })]);
    const u = render(() => <FriendsCardBody me="me" now={now} />);
    expect(await u.findByText("Walk today?")).toBeTruthy();
    click(u.getByRole("button", { name: "I'm in 💪" }));
    expect(await u.findByText("Bo: I'm in 💪")).toBeTruthy();
    click(u.getByRole("button", { name: copy.answerSeen }));
    expect(await u.findByText("You told Bo: I'm in 💪")).toBeTruthy();
    expect(seenIds("me")).toEqual(["answer:mine"]);
  });

  test("the push carries only the name", () => {
    expect([highFivePayload("Bo", false).title, highFivePayload("Bo", true).title, highFivePayload(" ", false).title]).toEqual(["Bo high fived your workout ✋", "Bo high fived you back ✋", "A friend high fived your workout ✋"]);
  });
});

test("friends copy never judges or counts time away", () => {
  const banned = /\b(fail|failed|debt|missed|lazy|behind|slacking|streak|skip|excuse|ago|yet to|waiting|more than|most|least|rank|times|\d+)\b/i;
  const strings = Object.values(copy).flatMap((v) => (typeof v === "string" ? [v] : typeof v === "object" ? Object.values(v) : typeof v === "function" ? [String((v as (a: string, b: string) => string)("Bo", "hi"))] : []));
  for (const s of strings) expect(s, s).not.toMatch(banned);
});

describe("progress on a profile (FB-053)", () => {
  const shared = {
    display_name: "Bo", shared: true as const, workouts: 12,
    lifts: [{ exercise_id: "leg_press", day: "2026-12-01", kg: 40, reps: 10 }, { exercise_id: "leg_press", day: "2026-12-08", kg: 45, reps: 10 }],
    body: null,
  };

  test("both switches start off; body weight only shows once progress is on, and goes off with it", async () => {
    await create("profiles", base);
    const u = render(() => <App Router={createAppRouter(memoryHistory("/profile"))} />);
    const toggle = (await u.findByRole("checkbox", { name: copy.shareProgressLabel })) as HTMLInputElement;
    expect(toggle.checked).toBe(false);
    expect(u.queryByRole("checkbox", { name: copy.shareBodyLabel })).toBeNull();
    click(toggle);
    const body = (await u.findByRole("checkbox", { name: copy.shareBodyLabel })) as HTMLInputElement;
    expect(body.checked).toBe(false);
    click(body);
    await waitFor(async () => expect((await list("profiles"))[0]).toMatchObject({ share_progress: true, share_body_weight: true }));
    click(u.getByRole("checkbox", { name: copy.shareProgressLabel }));
    await waitFor(async () => expect((await list("profiles"))[0]).toMatchObject({ share_progress: false, share_body_weight: false }));
  });

  test("a friend's name opens their profile", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    const { u } = await renderBody();
    expect((await u.findByRole("link", { name: "Bo" })).getAttribute("href")).toBe("/friends/bo");
  });

  test("shows workouts and lifting, and no body weight unless it was shared", async () => {
    const u = render(() => <FriendProfileBody load={async () => shared} />);
    expect(await u.findByRole("heading", { name: "Bo" })).toBeTruthy();
    expect(u.getByText("12 workouts so far")).toBeTruthy();
    expect(u.getByRole("img", { name: /^Leg press, kg: .* 45$/ })).toBeTruthy();
    expect(u.queryByRole("img", { name: /^Body weight/ })).toBeNull();
    u.unmount();
    const withBody = render(() => <FriendProfileBody load={async () => ({ ...shared, body: [{ day: "2026-12-08", kg: 76 }] })} />);
    expect(await withBody.findByRole("img", { name: /^Body weight, kg: .* 76$/ })).toBeTruthy();
  });

  test("private, not a friend any more, and no signal each say so", async () => {
    const priv = render(() => <FriendProfileBody load={async () => ({ display_name: "Bo", shared: false })} />);
    expect(await priv.findByText(copy.friendNotShared("Bo"))).toBeTruthy();
    priv.unmount();
    const gone = render(() => <FriendProfileBody load={async () => null} />);
    expect(await gone.findByText(copy.friendGone)).toBeTruthy();
    gone.unmount();
    const load = vi.fn(async () => shared).mockRejectedValueOnce(new Error("offline"));
    const u = render(() => <FriendProfileBody load={load} />);
    click(await u.findByRole("button", { name: copy.retry }));
    expect(await u.findByText("12 workouts so far")).toBeTruthy();
  });
});
