/** Lowercase, no accents, single spaces. */
export function normalize(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/** Every word of the query must start a word of the name (or alias). Names that start with the query come first. */
export function search<T extends { name: string; aliases?: string[] }>(items: T[], query: string, limit = 8): T[] {
  const q = normalize(query);
  if (!q) return [];
  const words = q.split(" ");
  const score = (item: T): number => {
    const names = [item.name, ...(item.aliases ?? [])].map(normalize);
    let best = -1;
    for (const n of names) {
      const nameWords = n.split(" ");
      if (!words.every((w) => nameWords.some((nw) => nw.startsWith(w)))) continue;
      best = Math.max(best, n.startsWith(q) ? 2 : 1);
    }
    return best;
  };
  return items
    .map((item) => ({ item, s: score(item) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.item.name.localeCompare(b.item.name))
    .slice(0, limit)
    .map((x) => x.item);
}
