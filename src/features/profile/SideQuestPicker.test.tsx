import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { beforeEach, expect, test } from "vitest";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import type { Profile } from "../../data/types";
import { useProfile } from "./profileStore";
import { SideQuestPicker } from "./SideQuestPicker";
import { Show } from "solid-js";

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  await create("profiles", { display_name: "Sari", sex: "F", tier: "tier_2" } as unknown as Profile);
});

function Screen() {
  const { profile } = useProfile();
  return <Show when={profile()}>{(p) => <SideQuestPicker profile={p()} />}</Show>;
}

test("a profile from before starts on Gym; taps save, and the last pick stays (FB-077)", async () => {
  const u = render(() => <Screen />);
  const on = (name: string) => u.getByRole("button", { name }).getAttribute("aria-pressed");
  const saved = async () => (await list("profiles"))[0]!.side_quests;
  await u.findByRole("button", { name: "Gym" });
  expect(on("Gym")).toBe("true");
  fireEvent.click(u.getByRole("button", { name: "Padel" }));
  await waitFor(() => expect(on("Padel")).toBe("true"));
  expect(await saved()).toEqual(["workout", "padel"]);
  fireEvent.click(u.getByRole("button", { name: "Gym" }));
  await waitFor(() => expect(on("Gym")).toBe("false"));
  fireEvent.click(u.getByRole("button", { name: "Padel" }));
  await new Promise((r) => setTimeout(r, 50));
  expect(on("Padel")).toBe("true");
  expect(await saved()).toEqual(["padel"]);
});
