import type { LevelUp } from "../../domain/friends/feed";
import { strengthGroups } from "../progress/strength";

/** "legs reached level 4", "legs and chest leveled up". Null when there is nothing this phone knows how to name. */
export function levelText(levels: readonly LevelUp[] | undefined): string | null {
  const known = (Array.isArray(levels) ? levels : []).flatMap((l) => {
    const group = strengthGroups.find((g) => g.id === l?.group);
    return group && Number.isInteger(l.level) ? [{ name: group.name.toLowerCase(), level: l.level }] : [];
  });
  if (known.length === 0) return null;
  if (known.length === 1) return `${known[0]!.name} reached level ${known[0]!.level}`;
  return `${known.slice(0, -1).map((k) => k.name).join(", ")} and ${known.at(-1)!.name} leveled up`;
}
