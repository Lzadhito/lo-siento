import type { LevelUp } from "../../domain/friends/feed";
import * as progress from "../progress/copy";
import { strengthGroups } from "../progress/strength";

/** "legs: 60 kg × 10", "legs and chest got stronger". Null when there is nothing this phone knows how to name. */
export function levelText(levels: readonly LevelUp[] | undefined): string | null {
  const known = (Array.isArray(levels) ? levels : []).flatMap((l) => {
    const group = strengthGroups.find((g) => g.id === l?.group);
    return group ? [{ name: group.name.toLowerCase(), kg: l.kg, reps: l.reps }] : [];
  });
  const one = known[0];
  if (!one) return null;
  if (known.length > 1) return `${known.slice(0, -1).map((k) => k.name).join(", ")} and ${known.at(-1)!.name} got stronger`;
  return Number.isFinite(one.kg) && Number.isFinite(one.reps) ? progress.strength(one.name, progress.set(one.kg!, one.reps!)) : `${one.name} got stronger`;
}
