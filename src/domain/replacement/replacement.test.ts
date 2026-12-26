import { describe, expect, test } from "vitest";
import { afterFound, afterMiss, afterPermanent, afterUndo, moveLater, offerPermanent, swapOffers, type MachineStatus } from "./replacement";

const c = (id: string, machine_id: string | null, knee_friendly = true) => ({ id, machine_id, knee_friendly });
const status = (m: Record<string, MachineStatus>) => (id: string) => m[id] ?? "unknown";

describe("swapOffers", () => {
  const list = [c("a", "m_unknown"), c("b", null), c("c", "m_found"), c("d", "m_absent"), c("e", "m_nf")];
  const s = status({ m_found: "found", m_absent: "absent", m_nf: "not_found_yet" });

  test("found machines first, then no machine, never absent, all of them", () => {
    expect(swapOffers(list, s, { kneeMode: false }).map((x) => x.id)).toEqual(["c", "b", "a", "e"]);
    expect(swapOffers([...list, c("f", null)], s, { kneeMode: false })).toHaveLength(5);
  });
  test("knee mode keeps knee-friendly only", () => {
    expect(swapOffers([c("x", null, false), c("y", null)], s, { kneeMode: true }).map((x) => x.id)).toEqual(["y"]);
  });
  test("excludes the current exercise", () => {
    expect(swapOffers(list, s, { kneeMode: false, exclude: ["c"] }).map((x) => x.id)).toEqual(["b", "a", "e"]);
  });
});

describe("machine status", () => {
  test("found resets", () => expect(afterFound()).toEqual({ status: "found", miss_count: 0 }));
  test("misses count up and offer permanent at 2", () => {
    const one = afterMiss({ status: "unknown", miss_count: 0 });
    expect(offerPermanent(one)).toBe(false);
    const two = afterMiss(one);
    expect(two).toEqual({ status: "not_found_yet", miss_count: 2 });
    expect(offerPermanent(two)).toBe(true);
    expect(offerPermanent(afterPermanent(two))).toBe(false);
  });
  test("a not-found machine found again is found", () => expect(afterFound().status).toBe("found"));
  test("undo", () => expect(afterUndo()).toEqual({ status: "unknown", miss_count: 0 }));
});

describe("moveLater", () => {
  test("moves after the next one", () => expect(moveLater(["a", "b", "c"], 0)).toEqual(["b", "a", "c"]));
  test("last item stays", () => expect(moveLater(["a", "b"], 1)).toEqual(["a", "b"]));
});
