import "fake-indexeddb/auto";
import { describe, expect, test } from "vitest";
import { SideQuestDB, TABLE_NAMES } from "./db";

describe("local database", () => {
  test("every data-model table exists, can be read, and starts empty", async () => {
    const db = new SideQuestDB("test-db-tables");
    await db.open();
    for (const name of TABLE_NAMES) {
      expect(await db.table(name).count(), name).toBe(0);
    }
    expect(await db.outbox.count()).toBe(0);
    db.close();
  });

  test("covers every synced table from docs/DATA_MODEL.md", () => {
    expect([...TABLE_NAMES].sort()).toEqual(
      [
        "households", "profiles", "workout_sessions", "set_logs", "exercise_settings", "swaps",
        "pain_checks", "gym_machines", "doubts", "food_logs", "my_foods", "body_metrics",
        "checkins", "rewards", "reactions", "week_plans", "pokes", "class_logs", "skill_quests",
      ].sort(),
    );
  });
});
