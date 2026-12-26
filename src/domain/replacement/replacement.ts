import { PERMANENT_SWAP_MISSES, SWAP_OFFERS_MAX } from "../constants";

export type MachineStatus = "unknown" | "found" | "not_found_yet" | "absent";
export type SwapReason = "not_found" | "busy" | "pain" | "bored";
export type Candidate = { id: string; machine_id: string | null; knee_friendly: boolean };
export type MachineState = { status: MachineStatus; miss_count: number };

/** Lower is offered first: machines we know are there, then no machine, then unknown, then not found yet. */
function rank(c: Candidate, statusOf: (machineId: string) => MachineStatus): number {
  if (c.machine_id === null) return 1;
  const s = statusOf(c.machine_id);
  return s === "found" ? 0 : s === "unknown" ? 2 : 3;
}

/**
 * RULES.md "Swapping exercises": same pattern (the candidates), back-friendly (content rule),
 * prefer found machines. Never an absent machine; knee-friendly only in knee mode. Max SWAP_OFFERS_MAX unless `max` says otherwise.
 */
export function swapOffers(
  candidates: Candidate[],
  statusOf: (machineId: string) => MachineStatus,
  o: { kneeMode: boolean; exclude?: string[]; max?: number },
): Candidate[] {
  return candidates
    .filter((c) => !(o.exclude ?? []).includes(c.id))
    .filter((c) => c.machine_id === null || statusOf(c.machine_id) !== "absent")
    .filter((c) => !o.kneeMode || c.knee_friendly)
    .map((c, i) => ({ c, i, r: rank(c, statusOf) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .slice(0, o.max ?? SWAP_OFFERS_MAX)
    .map((x) => x.c);
}

export const afterFound = (): MachineState => ({ status: "found", miss_count: 0 });
export const afterMiss = (m: MachineState): MachineState => ({ status: "not_found_yet", miss_count: m.miss_count + 1 });
export const afterPermanent = (m: MachineState): MachineState => ({ status: "absent", miss_count: m.miss_count });
export const afterUndo = (): MachineState => ({ status: "unknown", miss_count: 0 });
export const offerPermanent = (m: MachineState): boolean => m.status !== "absent" && m.miss_count >= PERMANENT_SWAP_MISSES;

/** "Do another exercise first": move the item at `index` to just after the next one. */
export function moveLater<T>(order: T[], index: number): T[] {
  if (index < 0 || index >= order.length - 1) return order;
  const next = [...order];
  const [item] = next.splice(index, 1);
  next.splice(index + 1, 0, item!);
  return next;
}
