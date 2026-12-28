/**
 * FB-073: the option that waited longest. Never used beats used, and a tie goes to the first in the list.
 * `lastUsed` gives an ISO time, or null for never. Undefined only when there are no options.
 */
export function waitedLongest<T>(options: readonly T[], lastUsed: (option: T) => string | null): T | undefined {
  let best: { option: T; at: string } | undefined;
  for (const option of options) {
    const at = lastUsed(option) ?? "";
    if (!best || at < best.at) best = { option, at };
  }
  return best?.option;
}
