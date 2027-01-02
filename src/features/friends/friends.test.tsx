import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { FriendAction } from "../../data/supabase";
import type { Person, Profile } from "../../data/types";
import { saveProfile } from "../profile/profileStore";
import { FriendProfileBody } from "./FriendProfileScreen";
import { FriendsBody } from "./FriendsScreen";
import { WorkoutBody } from "./WorkoutScreen";
import { RaceAsk } from "./RaceCards";
import { RaceNewBody } from "./RaceNewScreen";
import { TrainBody } from "./TrainScreen";
import { groupStrengths } from "../progress/strength";
import * as copy from "./copy";
import { FriendsCardBody } from "./FriendsCard";
import { waitingTabs } from "./waiting";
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
const friend = (user_id: string, display_name: string, status: "active" | "pending" | "requested" = "active") => ({ friendship_id: `f-${user_id}`, user_id, display_name, status, since: "x" });
const item = { session_id: "s1", user_id: "bo", display_name: "Bo", template: "A", variant: "short", finished_at: "2026-12-20T02:00:00Z", exercises: 4, sets: 12 };

const question = (id: string, over: object = {}) => ({ id, from_user: "bo", to_user: "me", line_id: 2, day: "2026-12-20", created_at: "2026-12-20T01:00:00Z", updated_at: "x", deleted_at: null, ...over });

async function renderBody(over: Partial<Profile> = {}, people = false, found: Person[] = []) {
  const act = vi.fn(async (_: FriendAction) => true);
  const find = vi.fn(async (_: string) => found);
  const p = await create("profiles", { ...base, ...over });
  const u = render(() => <FriendsBody me="me" profile={p} tab={people ? "people" : "feed"} act={act} find={find} now={now} />);
  return { u, act, find, p };
}
const renderPeople = (found: Person[] = []) => renderBody({}, true, found);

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

  test("sharing off: a short note with a way to change it, only once there are friends", async () => {
    const { u } = await renderBody();
    await u.findByText(copy.friendsEmpty);
    expect(u.queryByText(copy.privateNote)).toBeNull();
    await db.friend_list.put(friend("bo", "Bo"));
    expect(await u.findByText(copy.privateNote)).toBeTruthy();
    expect(u.getByRole("link", { name: copy.privateLink }).getAttribute("href")).toBe("/profile?tab=details");
  });

  test("no friends yet: the page leads to finding people", async () => {
    const { u } = await renderBody();
    expect((await u.findByRole("link", { name: copy.findFriends })).getAttribute("href")).toBe("/friends?tab=people");
  });

  test("friends show the avatar they picked, in the feed and the list (FB-051)", async () => {
    await db.friend_list.bulkPut([{ ...friend("bo", "Bo"), avatar: "panda" }, friend("cy", "Cy")]);
    await db.friend_feed.put(item);
    const { u } = await renderBody();
    await waitFor(() => expect(u.container.querySelectorAll('img[src="/avatars/panda.svg"]').length).toBe(1));
    u.unmount();
    const list = (await renderPeople()).u;
    await list.findByText("Cy");
    expect(list.container.querySelectorAll('img[src="/avatars/panda.svg"]').length).toBe(1);
    expect(list.getByText("C")).toBeTruthy(); // nothing picked: the first letter
  });

  test("feed shows safe facts with soft time, and a cheer is saved offline", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    await db.friend_feed.put(item);
    const { u } = await renderBody({ share_with_friends: true });
    expect(await u.findByText("Bo finished a workout")).toBeTruthy();
    expect(u.getByText("Session A · 12 sets · 3 h ago")).toBeTruthy();
    expect(u.queryByText(/kg/)).toBeNull();
    click(u.getByRole("button", { name: copy.highFiveFor("Bo") }));
    await waitFor(async () => expect(await list("reactions")).toMatchObject([{ from_user: "me", to_user: "bo", session_id: "s1", emoji: "✋" }]));
    expect(await u.findByLabelText("Your cheer")).toBeTruthy();
    expect((await db.outbox.toArray()).some((o) => o.table === "reactions")).toBe(true);
  });

  test("feed never shows someone who isn't an active friend", async () => {
    await db.friend_list.put(friend("bo", "Bo", "pending"));
    await db.friend_feed.put(item);
    const { u } = await renderBody();
    expect(await u.findByText(copy.friendsEmpty)).toBeTruthy();
    expect(u.queryByText(/Session A/)).toBeNull();
  });

  test("a level that went up is the headline; ones this phone can't name are ignored (FB-083)", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    await db.friend_feed.bulkPut([
      { ...item, session_id: "one", level_ups: [{ group: "legs", level: 4, kg: 60, reps: 10 }] },
      { ...item, session_id: "old", level_ups: [{ group: "back", level: 3 }] },
      { ...item, session_id: "two", level_ups: [{ group: "legs", level: 4 }, { group: "chest", level: 2 }] },
      { ...item, session_id: "odd", level_ups: [{ group: "<b>hi</b>", level: 4 }] },
    ]);
    const { u } = await renderBody();
    expect(await u.findByText("Bo's legs: 60 kg × 10".replace(" kg", "\u00a0kg"), { normalizer: (t) => t })).toBeTruthy();
    expect(u.getByText("Bo's legs and chest got stronger")).toBeTruthy();
    expect(u.getByText("Bo's back got stronger")).toBeTruthy();
    expect(u.getByText("Bo finished a workout")).toBeTruthy();
    expect(u.getAllByRole("button", { name: copy.highFiveFor("Bo") })).toHaveLength(4);
  });

  test("a quiet friend is poked with one tap, offline (FB-083)", async () => {
    await db.friend_list.put({ ...friend("bo", "Bo"), quiet_since: "2026-12-15" });
    const { u } = await renderBody();
    expect(await u.findByText("Bo has been quiet for 5 days")).toBeTruthy();
    click(u.getByRole("button", { name: copy.pokeFriend("Bo") }));
    expect(await u.findByText(copy.poked)).toBeTruthy();
    expect(await list("pokes")).toMatchObject([{ from_user: "me", to_user: "bo", kind: "poke", day: "2026-12-20" }]);
    expect((await db.outbox.toArray()).some((o) => o.table === "pokes")).toBe(true);
    await db.pokes.update((await list("pokes"))[0]!.id, { answer: "in" });
    expect(await u.findByText("I'm in 💪")).toBeTruthy();
  });

  test("a poked person sees who and answers, never a number of days (FB-083)", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    await db.pokes.put(question("k", { kind: "poke" }));
    const u = render(() => <FriendsCardBody me="me" now={now} />);
    const card = await u.findByLabelText("Bo poked you!");
    expect(card.textContent).toContain(copy.pokeAsks);
    expect(card.textContent).not.toMatch(/\d|day[^s]*s\b|quiet/);
    click(u.getByRole("button", { name: "Next time 👋" }));
    await waitFor(async () => expect((await list("pokes"))[0]).toMatchObject({ answer: "next" }));
  });

  test("a day we both trained has its own card (FB-083)", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    await db.together_days.put({ day: "2026-12-20", user_id: "bo", display_name: "Bo" });
    const { u } = await renderBody();
    expect(await u.findByText("You and Bo trained together")).toBeTruthy();
  });

  test("Moving today? once a day, offline, then the answer shows in its place", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    const { u } = await renderPeople();
    click(await u.findByRole("button", { name: copy.askFriend("Bo") }));
    click(u.getByRole("button", { name: copy.askKinds.walk }));
    await waitFor(async () => expect(await list("pokes")).toHaveLength(1));
    const q = (await list("pokes"))[0]!;
    expect(q).toMatchObject({ from_user: "me", to_user: "bo", day: "2026-12-20", kind: "walk" });
    expect((await db.outbox.toArray()).some((o) => o.table === "pokes")).toBe(true);
    expect(await u.findByText(copy.askedToday)).toBeTruthy();
    expect(u.queryByRole("button", { name: copy.askFriend("Bo") })).toBeNull();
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

  test("follow requests are accepted or rejected on People, with a dot on the tab", async () => {
    await db.friend_list.put(friend("cy", "Cy", "pending"));
    const { u, act } = await renderPeople();
    click(await u.findByRole("button", { name: "Accept Cy" }));
    await waitFor(() => expect(act).toHaveBeenCalledWith({ kind: "respond", id: "f-cy", accept: true }));
    await waitFor(() => expect((u.getByRole("button", { name: "Reject Cy" }) as HTMLButtonElement).disabled).toBe(false));
    click(u.getByRole("button", { name: "Reject Cy" }));
    await waitFor(() => expect(act).toHaveBeenCalledWith({ kind: "respond", id: "f-cy", accept: false }));
    expect(u.queryByRole("img", { name: copy.requestsTitle })).toBeNull();
    u.unmount();
    expect(await (await renderBody()).u.findByRole("img", { name: copy.requestsTitle })).toBeTruthy();
  });

  test("find by name: follow, take a request back, answer one, and see who is a friend already", async () => {
    await db.friend_list.bulkPut([friend("bo", "Bob"), friend("cy", "Bobby", "requested"), friend("di", "Bobo", "pending")]);
    const { u, act, find } = await renderPeople([["bo", "Bob"], ["cy", "Bobby"], ["di", "Bobo"], ["ed", "Bobbie"]].map(([user_id, display_name]) => ({ user_id: user_id!, display_name: display_name! })));
    const input = await u.findByRole("searchbox", { name: copy.findLabel });
    const type = (value: string) => {
      fireEvent.input(input, { target: { value } });
      flush();
    };
    type("b");
    expect(u.queryByLabelText(copy.resultsTitle)).toBeNull();
    type("bo");
    type("bob ");
    click(await u.findByRole("button", { name: "Follow Bobbie" }));
    expect(find.mock.calls).toEqual([["bob"]]); // one question for a name typed in one go
    await waitFor(() => expect(act).toHaveBeenCalledWith({ kind: "follow", user: "ed" }));
    expect(u.getByRole("button", { name: "Accept Bobo" })).toBeTruthy();
    expect(u.getByText(copy.alreadyFriends)).toBeTruthy();
    expect(u.queryByText(copy.friendsTitle)).toBeNull(); // only results while searching
    click(u.getByRole("button", { name: copy.takeBack("Bobby") }));
    await waitFor(() => expect(act).toHaveBeenCalledWith({ kind: "unfollow", id: "f-cy" }));
    await db.friend_list.put(friend("ed", "Bobbie", "requested"));
    expect(await u.findByRole("button", { name: copy.takeBack("Bobbie") })).toBeTruthy();
    type("");
    expect(await u.findByText(copy.friendsTitle)).toBeTruthy();
  });

  test("a search that finds nobody, or can't reach the server, says so", async () => {
    const { u, find } = await renderPeople();
    const input = await u.findByRole("searchbox", { name: copy.findLabel });
    fireEvent.input(input, { target: { value: "zed" } });
    expect(await u.findByText(copy.nobody)).toBeTruthy();
    find.mockRejectedValueOnce(new Error("offline"));
    fireEvent.input(input, { target: { value: "zedd" } });
    expect(await u.findByText(copy.needsSignal)).toBeTruthy();
  });

  test("an action that didn't go through says so", async () => {
    await db.friend_list.put(friend("cy", "Cy", "pending"));
    const { u, act } = await renderPeople();
    act.mockResolvedValueOnce(false);
    click(await u.findByRole("button", { name: "Accept Cy" }));
    expect(await u.findByText(copy.needsSignal)).toBeTruthy();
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

  test("the dot means something needs my answer: looking doesn't clear it, and feed updates and high fives never set it", async () => {
    const waiting = async () => waitingTabs(await db.friend_list.toArray(), await db.pokes.toArray(), await db.train_invites.toArray(), await db.races.toArray(), "me", now());
    await db.friend_list.bulkPut([friend("bo", "Bo"), friend("di", "Di", "requested")]);
    await db.reactions.put(hand("r1", "bo", "me"));
    expect(await waiting()).toEqual({ feed: false, race: false, people: false });
    await db.friend_list.put(friend("cy", "Cy", "pending"));
    await db.pokes.put(question("k"));
    expect(await waiting()).toEqual({ feed: true, race: false, people: true });
    const { u } = await renderBody();
    expect(await u.findByRole("img", { name: copy.requestsTitle })).toBeTruthy();
    expect(u.queryByRole("img", { name: copy.feedDot })).toBeNull();
    u.unmount();
    const people = await renderPeople();
    expect(await people.u.findByRole("img", { name: copy.feedDot })).toBeTruthy();
    expect((await waiting()).people).toBe(true);
  });

  test("new profiles share sessions and progress with friends; ones from before stay off until turned on in Profile (FB-057)", async () => {
    const { user_id: _u, household_id: _h, share_with_partner: _s, ...values } = base;
    expect(await saveProfile(values as never)).toMatchObject({ share_with_friends: true, share_classes_with_friends: true, share_progress: true });
    await db.profiles.clear();
    await create("profiles", base);
    const u = render(() => <App Router={createAppRouter(memoryHistory("/profile?tab=details"))} />);
    const toggle = (await u.findByRole("checkbox", { name: copy.shareLabel })) as HTMLInputElement;
    expect(toggle.checked).toBe(false);
    expect(u.queryByRole("checkbox", { name: copy.shareClassesLabel })).toBeNull();
    expect(u.getByText(copy.findable)).toBeTruthy();
    click(toggle);
    await waitFor(async () => expect((await list("profiles"))[0]).toMatchObject({ share_with_friends: true, share_classes_with_friends: true }));
    click(await u.findByRole("checkbox", { name: copy.shareClassesLabel }));
    await waitFor(async () => expect((await list("profiles"))[0]!.share_classes_with_friends).toBe(false));
    // A no to walks and classes survives turning sessions off and on.
    click(u.getByRole("checkbox", { name: copy.shareLabel }));
    await waitFor(async () => expect((await list("profiles"))[0]!.share_with_friends).toBe(false));
    click(u.getByRole("checkbox", { name: copy.shareLabel }));
    await waitFor(async () => expect((await list("profiles"))[0]).toMatchObject({ share_with_friends: true, share_classes_with_friends: false }));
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

  test("a profile from before has both switches off; body weight only shows once progress is on, and goes off with it", async () => {
    await create("profiles", base);
    const u = render(() => <App Router={createAppRouter(memoryHistory("/profile?tab=details"))} />);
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
    const { u } = await renderPeople();
    expect((await u.findByRole("link", { name: "Bo" })).getAttribute("href")).toBe("/friends/bo");
  });

  test("shows workouts and lifting, and no body weight unless it was shared", async () => {
    const u = render(() => <FriendProfileBody user="bo" now={now} unfollow={async () => true} load={async () => shared} />);
    expect(await u.findByRole("heading", { name: "Bo" })).toBeTruthy();
    expect(u.getByText("12 workouts so far")).toBeTruthy();
    expect(u.getByRole("img", { name: /^Leg press, kg: .* 45$/ })).toBeTruthy();
    expect(u.queryByRole("img", { name: /^Body weight/ })).toBeNull();
    u.unmount();
    const withBody = render(() => <FriendProfileBody user="bo" now={now} unfollow={async () => true} load={async () => ({ ...shared, body: [{ day: "2026-12-08", kg: 76 }] })} />);
    expect(await withBody.findByRole("img", { name: /^Body weight, kg: .* 76$/ })).toBeTruthy();
  });

  test("their lifts show, by the same rule as mine (FB-083)", async () => {
    const u = render(() => <FriendProfileBody user="bo" now={now} unfollow={async () => true} load={async () => ({ ...shared, level_sets: [{ exercise_id: "leg_press", kg: 60, reps: 10 }, { exercise_id: "from_a_newer_app", kg: 60, reps: 10 }] })} />);
    const card = await u.findByLabelText("Strength");
    expect(card.querySelectorAll("li")).toHaveLength(1);
    const training = { sessions: [{ id: "s", finished_at: "2026-12-01T00:00:00Z", started_at: "2026-12-01T00:00:00Z", deleted_at: null }], sets: [10, 10].map((reps) => ({ session_id: "s", exercise_id: "leg_press", weight_kg: 60, reps, deleted_at: null })), classes: [] };
    const mine = groupStrengths(training as never)[0]!.best.now;
    expect(mine.level).toBeGreaterThan(1);
    expect(card.textContent).toContain(`Legs${mine.set.kg}\u00a0kg × ${mine.set.reps}`);
  });

  test("unfollow is on their profile and asks for a second tap", async () => {
    const unfollow = vi.fn(async () => false);
    const u = render(() => <FriendProfileBody user="bo" now={now} unfollow={unfollow} load={async () => ({ display_name: "Bo", shared: false })} />);
    click(await u.findByRole("button", { name: copy.unfollow }));
    expect(unfollow).not.toHaveBeenCalled();
    click(u.getByRole("button", { name: copy.unfollowConfirm }));
    await waitFor(() => expect(unfollow).toHaveBeenCalledTimes(1));
    expect(await u.findByText(copy.needsSignal)).toBeTruthy();
  });

  test("their shared activity shows even when progress isn't shared, and nobody else's (FB-061)", async () => {
    await db.friend_feed.bulkPut([item, { ...item, session_id: "w", kind: "walk", finished_at: "2026-12-19T02:00:00Z" }, { ...item, session_id: "c", user_id: "cy", kind: "class" }]);
    const u = render(() => <FriendProfileBody user="bo" now={now} unfollow={async () => true} load={async () => ({ display_name: "Bo", shared: false })} />);
    const card = await u.findByLabelText(copy.activityTab);
    await waitFor(() => expect([...card.querySelectorAll("li")].map((li) => li.textContent)).toEqual(["Session A (30 min) · 4 exercises · 12 sets3 h ago ›", "Walkyesterday ›"]));
    expect(u.getByText(copy.friendNotShared)).toBeTruthy();
  });

  test("private, not a friend any more, and no signal each say so", async () => {
    const priv = render(() => <FriendProfileBody user="bo" now={now} unfollow={async () => true} load={async () => ({ display_name: "Bo", shared: false })} />);
    expect(await priv.findByText(copy.friendNotShared)).toBeTruthy();
    priv.unmount();
    const gone = render(() => <FriendProfileBody user="bo" now={now} unfollow={async () => true} load={async () => null} />);
    expect(await gone.findByText(copy.friendGone)).toBeTruthy();
    gone.unmount();
    const load = vi.fn(async () => shared).mockRejectedValueOnce(new Error("offline"));
    const u = render(() => <FriendProfileBody user="bo" now={now} unfollow={async () => true} load={load} />);
    click(await u.findByRole("button", { name: copy.retry }));
    expect(await u.findByText("12 workouts so far")).toBeTruthy();
  });
});

describe("a friend's workout (FB-083)", () => {
  const open = (load: Parameters<typeof WorkoutBody>[0]["load"]) => render(() => <WorkoutBody id="s1" me="me" now={now} load={load} />);
  beforeEach(async () => {
    await db.friend_feed.put(item);
  });

  test("exercises with only their sets, unless weights are shared", async () => {
    const u = open(async () => ({ exercises: [{ exercise_id: "leg_press", sets: 2 }, { exercise_id: "chest_press", sets: 1, lifts: [{ kg: 20, reps: 12 }] }, { exercise_id: "from_a_newer_app", sets: 1 }] }));
    expect(await u.findByRole("heading", { name: "Bo finished a workout" })).toBeTruthy();
    await waitFor(() => expect([...u.container.querySelectorAll("li")].map((li) => li.textContent)).toEqual(["Leg press2 sets", "Machine chest press20\u00a0kg\u00a0×\u00a012", "Exercise1 set"]));
  });

  test("a sport says which and how long; not shared and no signal each say so", async () => {
    const sport = open(async () => ({ type: "badminton", minutes: 60 }));
    expect(await sport.findByText("Badminton")).toBeTruthy();
    expect(sport.getByText("60 min")).toBeTruthy();
    sport.unmount();
    const gone = open(async () => null);
    expect(await gone.findByText(copy.workoutGone)).toBeTruthy();
    expect(gone.queryByRole("heading")).toBeNull();
    gone.unmount();
    const u = open(vi.fn(async () => ({ type: "yoga", minutes: 30 })).mockRejectedValueOnce(new Error("offline")));
    click(await u.findByRole("button", { name: copy.retry }));
    expect(await u.findByText("Yoga")).toBeTruthy();
  });

  test("a tap on the feed card opens it", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    const { u } = await renderBody();
    expect((await u.findByRole("link", { name: "Bo finished a workout" })).getAttribute("href")).toBe("/friends/workout/s1");
  });
});

describe("train together (FB-083)", () => {
  test("several friends, a day and a part of it; past parts of today are off", async () => {
    await db.friend_list.bulkPut([friend("bo", "Bo"), friend("cy", "Cy"), friend("di", "Di", "requested")]);
    const act = vi.fn(async () => true);
    const u = render(() => <TrainBody now={now} act={act} />);
    click(await u.findByRole("button", { name: "Bo" }));
    click(u.getByRole("button", { name: "Cy" }));
    expect(u.queryByRole("button", { name: "Di" })).toBeNull();
    click(u.getByRole("radio", { name: "Today" }));
    expect(u.getByRole("radio", { name: "Evening" }).hasAttribute("disabled")).toBe(false);
    expect(u.getByRole("radio", { name: "Morning" }).hasAttribute("disabled")).toBe(true);
    expect(u.getByRole("radio", { name: "Afternoon" }).getAttribute("aria-checked")).toBe("true");
    click(u.getByRole("button", { name: "Invite Bo and Cy" }));
    await waitFor(() => expect(act).toHaveBeenCalledWith({ kind: "invite", users: ["bo", "cy"], what: "gym", day: "2026-12-20", part: "afternoon" }));
    expect(await u.findByText("Invited Bo and Cy")).toBeTruthy();
  });
});

describe("a race (FB-083)", () => {
  const race = { id: "r1", user_id: "bo", goal: 5, my_turn: true, started_on: null, mine: 0, theirs: 0, finished_on: null, result: null };

  test("the tab is always there; an ask can be answered with another goal", async () => {
    await db.friend_list.put(friend("bo", "Bo"));
    const me = { display_name: "Sam", avatar: null };
    const act = vi.fn(async () => true);
    const { u } = await renderBody();
    expect(await u.findByRole("link", { name: copy.raceTab })).toBeTruthy();
    u.unmount();
    const a = render(() => <RaceAsk race={race} me={me} them={{ display_name: "Bo", avatar: null }} act={act} />);
    click(a.getByRole("button", { name: copy.changeGoal }));
    expect(a.getByRole("button", { name: copy.suggest(5) }).hasAttribute("disabled")).toBe(true);
    click(a.getByRole("button", { name: copy.more }));
    click(a.getByRole("button", { name: copy.suggest(6) }));
    await waitFor(() => expect(act).toHaveBeenCalledWith({ kind: "change", id: "r1", goal: 6 }));
  });

  test("a new race: one friend, not one I already race, and it says when it didn't go through", async () => {
    await db.friend_list.bulkPut([friend("bo", "Bo"), friend("cy", "Cy")]);
    await db.races.put(race);
    const act = vi.fn(async () => false);
    const done = vi.fn();
    const u = render(() => <RaceNewBody act={act} onDone={done} />);
    click(await u.findByRole("button", { name: "Cy" }));
    expect(u.queryByRole("button", { name: "Bo" })).toBeNull();
    click(u.getByRole("button", { name: "Challenge Cy" }));
    expect(await u.findByText(copy.needsSignal)).toBeTruthy();
    expect(act).toHaveBeenCalledWith({ kind: "start", user: "cy", goal: 5 });
    expect(done).not.toHaveBeenCalled();
  });
});
