import { TIMER_READY_S } from "../constants";

// FB-074: the countdown for anything done by time: carries, holds, stretches, warm-up and cardio. RULES.md "Timed moves".

export type Part = {
  /** "ready" is the time to get into position, or to switch sides. */
  kind: "ready" | "go";
  /** 1 or 2 for a move done on each side, else null. */
  side: 1 | 2 | null;
  seconds: number;
};

/** One side, or both with time to switch in between. Without `ready` (a warm-up, cardio) it starts right away. */
export function partsOf(o: { seconds: number; eachSide?: boolean; ready?: boolean }): Part[] {
  const sides = o.eachSide ? ([1, 2] as const) : ([null] as const);
  return sides.flatMap((side): Part[] => [
    ...(o.ready || side === 2 ? [{ kind: "ready" as const, side, seconds: TIMER_READY_S }] : []),
    { kind: "go", side, seconds: o.seconds },
  ]);
}

/** The running part and its whole seconds left, or null when all of it is over. Always from the start time, so a sleeping screen can't make it drift. */
export function partAt(parts: readonly Part[], elapsedMs: number): { index: number; part: Part; left: number; doneMs: number } | null {
  let start = 0;
  for (const [index, part] of parts.entries()) {
    const end = start + part.seconds * 1000;
    if (elapsedMs < end) return { index, part, left: Math.ceil((end - Math.max(0, elapsedMs)) / 1000), doneMs: Math.max(0, elapsedMs - start) };
    start = end;
  }
  return null;
}

/** When each part ends, in seconds from the start. */
export function endsOf(parts: readonly Part[]): number[] {
  let at = 0;
  return parts.map((p) => (at += p.seconds));
}

/** What one side (or the whole move) took. Both sides are the same: a side cut short shortens the next. */
export const secondsOf = (parts: readonly Part[]): number => parts.at(-1)?.seconds ?? 0;

/**
 * The person ends the running part early. While getting ready that starts the move now; during the move it keeps the
 * seconds done, and the other side gets the same. `left` is what still has to run; empty means finished, after `seconds`.
 */
export function endPart(parts: readonly Part[], elapsedMs: number): { left: Part[]; seconds: number } {
  const at = partAt(parts, elapsedMs);
  if (!at) return { left: [], seconds: secondsOf(parts) };
  const rest = parts.slice(at.index + 1);
  if (at.part.kind === "ready") return { left: rest, seconds: secondsOf(parts) };
  const seconds = Math.max(1, Math.floor(at.doneMs / 1000));
  return { left: rest.map((p) => (p.kind === "go" ? { ...p, seconds } : p)), seconds };
}
