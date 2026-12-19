import { render } from "@solidjs/testing-library";
import { memoryHistory } from "@solidjs/router";
import { beforeEach, describe, expect, test } from "vitest";
import { App } from "../../app/App";
import { createAppRouter } from "../../app/router";
import { db } from "../../data/db";
import { create } from "../../data/repo";
import * as copy from "./copy";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
const renderAt = (path: string) => render(() => <App Router={createAppRouter(memoryHistory(path))} />);
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
});

describe("settings: account", () => {
  test("without Supabase settings the app says it stays local", async () => {
    await create("profiles", base);
    const u = renderAt("/settings");
    expect(await u.findByText(copy.notConfigured)).toBeTruthy();
  });

});
