import "fake-indexeddb/auto";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { db } from "./db";
import { clock, create, get, list, softDelete, update } from "./repo";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const food = { profile_id: "p1", name: "Tempe orek", kcal: 120, protein_g: 8, use_count: 0 };

let tick = 0;

beforeEach(async () => {
  vi.restoreAllMocks();
  await Promise.all([...db.tables].map((t) => t.clear()));
  tick = 0;
  clock.now = () => new Date(Date.UTC(2026, 11, 14, 12, 0, tick++)).toISOString();
});

describe("create", () => {
  test("sets a phone-made uuid, timestamps and no deleted_at", async () => {
    const row = await create("my_foods", food);
    expect(row.id).toMatch(UUID);
    expect(row.created_at).toBe(row.updated_at);
    expect(row.deleted_at).toBeNull();
    expect(row).toMatchObject(food);
    expect(await db.my_foods.get(row.id)).toEqual(row);
  });

  test("gives every row its own id", async () => {
    const a = await create("my_foods", food);
    const b = await create("my_foods", food);
    expect(a.id).not.toBe(b.id);
  });

  test("adds exactly one outbox entry naming table, row and kind of change", async () => {
    const row = await create("my_foods", food);
    const entries = await db.outbox.toArray();
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ table: "my_foods", row_id: row.id, op: "upsert", payload: row });
    expect(entries[0]!.id).toMatch(UUID);
  });

  test("a failed write leaves neither the row nor an outbox entry", async () => {
    vi.spyOn(db.outbox, "add").mockRejectedValueOnce(new Error("boom"));
    await expect(create("my_foods", food)).rejects.toThrow("boom");
    expect(await db.my_foods.count()).toBe(0);
    expect(await db.outbox.count()).toBe(0);
  });
});

describe("update", () => {
  test("moves updated_at forward and keeps id and created_at", async () => {
    const row = await create("my_foods", food);
    const next = await update("my_foods", row.id, { use_count: 3 });
    expect(next.use_count).toBe(3);
    expect(next.name).toBe(food.name);
    expect(next.id).toBe(row.id);
    expect(next.created_at).toBe(row.created_at);
    expect(next.updated_at > row.updated_at).toBe(true);
    expect(await db.my_foods.get(row.id)).toEqual(next);
  });

  test("adds one outbox entry", async () => {
    const row = await create("my_foods", food);
    await update("my_foods", row.id, { use_count: 1 });
    const entries = await db.outbox.toArray();
    expect(entries.filter((e) => e.row_id === row.id)).toHaveLength(2);
  });

  test("a failed update leaves the row and outbox as they were", async () => {
    const row = await create("my_foods", food);
    vi.spyOn(db.outbox, "add").mockRejectedValueOnce(new Error("boom"));
    await expect(update("my_foods", row.id, { use_count: 9 })).rejects.toThrow("boom");
    expect((await db.my_foods.get(row.id))!.use_count).toBe(0);
    expect(await db.outbox.count()).toBe(1);
  });

  test("updating a missing row throws and writes nothing", async () => {
    await expect(update("my_foods", "nope", { use_count: 1 })).rejects.toThrow();
    expect(await db.outbox.count()).toBe(0);
  });
});

describe("softDelete", () => {
  test("keeps the row with deleted_at set and hides it from reads", async () => {
    const row = await create("my_foods", food);
    await softDelete("my_foods", row.id);
    const stored = await db.my_foods.get(row.id);
    expect(stored?.deleted_at).not.toBeNull();
    expect(await list("my_foods")).toEqual([]);
    expect(await get("my_foods", row.id)).toBeUndefined();
  });

  test("records the delete in the outbox", async () => {
    const row = await create("my_foods", food);
    await softDelete("my_foods", row.id);
    const entries = await db.outbox.orderBy("created_at").toArray();
    expect(entries).toHaveLength(2);
    expect(entries.at(-1)).toMatchObject({ table: "my_foods", row_id: row.id, op: "delete" });
  });

  test("a failed delete leaves the row visible", async () => {
    const row = await create("my_foods", food);
    vi.spyOn(db.outbox, "add").mockRejectedValueOnce(new Error("boom"));
    await expect(softDelete("my_foods", row.id)).rejects.toThrow("boom");
    expect(await list("my_foods")).toHaveLength(1);
  });
});

describe("reads", () => {
  test("list returns only live rows, and get returns a live row", async () => {
    const a = await create("my_foods", food);
    const b = await create("my_foods", { ...food, name: "Tahu" });
    await softDelete("my_foods", a.id);
    expect((await list("my_foods")).map((r) => r.id)).toEqual([b.id]);
    expect(await get("my_foods", b.id)).toEqual(b);
  });

  test("list can filter", async () => {
    await create("my_foods", food);
    const other = await create("my_foods", { ...food, profile_id: "p2" });
    expect((await list("my_foods", (r) => r.profile_id === "p2")).map((r) => r.id)).toEqual([other.id]);
  });
});
