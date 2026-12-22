import "fake-indexeddb/auto";
import { beforeEach, describe, expect, test } from "vitest";
import { db } from "./db";
import { create, softDelete } from "./repo";
import { buildExport, exportFileName, readExport } from "./export";

const profile = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
});

describe("download my data (FB-005)", () => {
  test("has my live rows, not deleted ones, not another profile's, not the outbox or friend caches", async () => {
    const me = await create("profiles", profile);
    const other = await create("profiles", { ...profile, display_name: "Other" });
    await create("body_metrics", { profile_id: me.id, date: "2026-12-15", weight_kg: 76, waist_cm: null });
    const gone = await create("body_metrics", { profile_id: me.id, date: "2026-12-14", weight_kg: 77, waist_cm: null });
    await softDelete("body_metrics", gone.id);
    await create("body_metrics", { profile_id: other.id, date: "2026-12-15", weight_kg: 60, waist_cm: null });
    await db.friend_feed.put({ session_id: "x", user_id: "u", display_name: "Friend", template: "A", variant: "full", finished_at: "2026-12-15T00:00:00Z", exercises: 1, sets: 1 });

    const out = await readExport(me, "2026-12-15T10:00:00Z");
    expect(out).toMatchObject({ app: "side-quest", format: 1, profile_id: me.id, exported_at: "2026-12-15T10:00:00Z" });
    expect(out.tables.profiles?.map((r) => r.id)).toEqual([me.id]);
    expect(out.tables.body_metrics?.map((r) => r.weight_kg)).toEqual([76]);
    expect(Object.keys(out.tables)).not.toContain("outbox");
    expect(JSON.stringify(out)).not.toContain("friend_feed");
    expect(JSON.stringify(out)).not.toContain("Friend\"");
  });

  test("reactions only when they involve me", () => {
    const rows = { reactions: [
      { id: "1", from_user: "me", to_user: "p", deleted_at: null },
      { id: "2", from_user: "a", to_user: "b", deleted_at: null },
    ] };
    expect(buildExport(rows, { id: "x", user_id: "me" }, "t").tables.reactions?.map((r) => r.id)).toEqual(["1"]);
    expect(buildExport(rows, { id: "x", user_id: null }, "t").tables.reactions).toBeUndefined();
  });

  test("pokes only when they involve me", () => {
    const rows = { pokes: [
      { id: "1", from_user: "f", to_user: "me", deleted_at: null },
      { id: "2", from_user: "a", to_user: "b", deleted_at: null },
    ] };
    expect(buildExport(rows, { id: "x", user_id: "me" }, "t").tables.pokes?.map((r) => r.id)).toEqual(["1"]);
  });

  test("file name has the date", () => expect(exportFileName("2026-12-15T10:00:00Z")).toBe("side-quest-2026-12-15.json"));
});
