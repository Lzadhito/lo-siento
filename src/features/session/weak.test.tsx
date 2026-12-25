import { fireEvent, render, waitFor } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create } from "../../data/repo";
import type { Profile } from "../../data/types";
import { finishSession, logSet, savePain, startSession } from "./actions";

let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", {
    user_id: null, household_id: null, display_name: "Sam", sex: "M", birth_year: 1990, height_cm: 170, weight_kg: 70,
    activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
  });
  await savePain(profile, null, "screening");
  const s = await startSession(profile, "B", false);
  await logSet(profile, s.id, "shoulder_press", "vertical_push", 1, 10, 10, 2);
  await finishSession(profile, s.id, 1, ["vertical_push"]);
});

const open = () => render(() => <App Router={createAppRouter(memoryHistory("/today"))} />);

describe("weak muscles get more work (FB-015)", () => {
  test("today's session says so without any tap", async () => {
    const screen = open();
    const note = await waitFor(() => screen.getByTestId("weak-note"));
    expect(note.textContent).toContain("Shoulders");
  });

  test("a sore back day adds nothing", async () => {
    const screen = open();
    await waitFor(() => screen.getByTestId("weak-note"));
    fireEvent.click(screen.getByLabelText("Back hurts"));
    await waitFor(() => expect(screen.queryByTestId("weak-note")).toBeNull());
  });
});
