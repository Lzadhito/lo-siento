import { describe, expect, test } from "vitest";
import { extraRows, pulledUpTo, pullSince, rowsToWrite } from "./merge";

const row = (id: string, updated_at: string, extra: object = {}) => ({ id, updated_at, deleted_at: null as string | null, ...extra });
const mapOf = (...rows: { id: string; updated_at: string }[]) => new Map(rows.map((r) => [r.id, r]));

describe("rowsToWrite", () => {
  test("an empty phone gets every row", () => {
    const remote = [row("a", "2026-12-01T00:00:00.000Z"), row("b", "2026-12-02T00:00:00.000Z")];
    expect(rowsToWrite(remote, new Map(), new Set())).toEqual(remote);
  });
  test("the newer copy wins, an equal one changes nothing", () => {
    const remote = [row("older", "2026-12-01T00:00:00.000Z"), row("newer", "2026-12-03T00:00:00.000Z"), row("same", "2026-12-02T00:00:00.000Z")];
    const local = mapOf(...["older", "newer", "same"].map((id) => row(id, "2026-12-02T00:00:00.000Z")));
    expect(rowsToWrite(remote, local, new Set()).map((r) => r.id)).toEqual(["newer"]);
  });
  test("a row with a change waiting to be sent is kept, even when the server has a newer one", () => {
    expect(rowsToWrite([row("a", "2999-01-01T00:00:00.000Z")], mapOf(row("a", "2026-12-02T00:00:00.000Z")), new Set(["a"]))).toEqual([]);
  });
  test("a delete made on another phone applies here", () => {
    const deleted = row("a", "2026-12-03T00:00:00.000Z", { deleted_at: "2026-12-03T00:00:00.000Z" });
    expect(rowsToWrite([deleted], mapOf(row("a", "2026-12-02T00:00:00.000Z")), new Set())).toEqual([deleted]);
  });
});

describe("where a pull starts", () => {
  const now = new Date("2026-12-22T00:00:00.000Z");
  test("the first pull asks for everything", () => expect(pullSince(null, now)).toBeNull());
  test("later pulls look back a week for changes sent late", () => {
    expect(pullSince("2026-12-20T00:00:00.000Z", now)).toBe("2026-12-13T00:00:00.000Z");
  });
  test("a clock running ahead never skips rows", () => {
    expect(pullSince("2030-01-01T00:00:00.000Z", now)).toBe("2026-12-15T00:00:00.000Z");
  });
  test("remembers the latest change seen", () => {
    expect(pulledUpTo(null, [])).toBeNull();
    expect(pulledUpTo("2026-12-05T00:00:00.000Z", [row("a", "2026-12-01T00:00:00.000Z")])).toBe("2026-12-05T00:00:00.000Z");
    expect(pulledUpTo(null, [row("a", "2026-12-01T00:00:00.000Z"), row("b", "2026-12-03T00:00:00.000Z")])).toBe("2026-12-03T00:00:00.000Z");
  });
});

describe("extraRows", () => {
  const key = (r: { exercise: string }) => r.exercise;
  const s = (id: string, exercise: string, at: string, calibrated = false) => ({ ...row(id, at), exercise, calibrated });
  test("one row per key: the latest stays", () => {
    expect(extraRows([s("1", "leg_press", "a"), s("2", "leg_press", "b"), s("3", "row", "a")], key)).toEqual(["1"]);
  });
  test("a calibrated load beats a newer one that isn't", () => {
    expect(extraRows([s("1", "leg_press", "a", true), s("2", "leg_press", "b")], key, (r) => Number(r.calibrated))).toEqual(["2"]);
  });
  test("an exact tie keeps the same row in any order", () => {
    const [a, b] = [s("1", "row", "a"), s("2", "row", "a")];
    expect(extraRows([a, b], key)).toEqual(extraRows([b, a], key));
  });
});
