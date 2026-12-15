import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { flush } from "solid-js";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import * as copy from "./copy";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
const renderAt = (path: string) => render(() => <App Router={createAppRouter(memoryHistory(path))} />);
const click = (el: HTMLElement) => {
  fireEvent.click(el);
  flush();
};

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
});

describe("settings: account and sharing", () => {
  test("without Supabase settings the app says it stays local", async () => {
    await create("profiles", base);
    const u = renderAt("/settings");
    expect(await u.findByText(copy.notConfigured)).toBeTruthy();
  });

  test("sharing is off by default, explained, and can be turned on", async () => {
    await create("profiles", base);
    const u = renderAt("/settings");
    const toggle = (await u.findByRole("checkbox", { name: copy.shareLabel })) as HTMLInputElement;
    expect(toggle.checked).toBe(false);
    expect(u.getByText(copy.ownerLimit)).toBeTruthy();
    click(toggle);
    await waitFor(async () => expect((await list("profiles"))[0]!.share_with_partner).toBe(true));
  });
});

describe("partner screen", () => {
  test("a partner who keeps things private shows only that", async () => {
    await create("profiles", base);
    await db.partner_members.put({ user_id: "b", display_name: "Bo", share_with_partner: false });
    const u = renderAt("/partner");
    expect(await u.findByText(copy.partnerHidden("Bo"))).toBeTruthy();
  });

  test("a sharing partner's week shows", async () => {
    await create("profiles", base);
    await db.partner_members.put({ user_id: "b", display_name: "Bo", share_with_partner: true });
    await db.partner_sessions.put({ id: "s", user_id: "b", template: "A", variant: "short", finished_at: new Date().toISOString() });
    const u = renderAt("/partner");
    expect(await u.findByText(copy.partnerWeek("Bo", 1))).toBeTruthy();
    expect(u.getByText(/30 min/)).toBeTruthy();
  });
});

describe("I'm unsure", () => {
  test("a question is saved offline and waits for a reply", async () => {
    await create("profiles", base);
    const u = renderAt("/session");
    click(await u.findByRole("button", { name: "Continue" }));
    click(await u.findByRole("button", { name: "Done, next" }));
    click(await u.findByRole("button", { name: "Done, next" }));
    click(await u.findByRole("button", { name: /Suggested/ })); // FB-010: "What's next?"
    click(await u.findByRole("button", { name: copy.unsureLabel }));
    fireEvent.input(u.getByLabelText("Your question"), { target: { value: "Is my back flat enough?" } });
    flush();
    click(u.getByRole("button", { name: "Send question" }));
    expect(await u.findByText("Waiting for a reply")).toBeTruthy();
    expect((await list("doubts"))[0]).toMatchObject({ exercise_id: "leg_press", question: "Is my back flat enough?", reply: null });
  });
});
