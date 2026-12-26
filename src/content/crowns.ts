/** FB-054: the six crowns, in order. Drawn by scripts/crowns.mjs into public/crowns. The names are for screen readers; the app shows pictures only. */
export const CROWNS = [
  { id: "leaves", label: "Crown of leaves" },
  { id: "bronze", label: "Bronze crown" },
  { id: "silver", label: "Silver crown" },
  { id: "gold", label: "Gold crown" },
  { id: "jewels", label: "Jeweled crown" },
  { id: "royal", label: "Royal crown" },
] as const;

/** The crown for a stage from 1 to 6. Undefined for 0, before the first workout. */
export const crownOf = (stage: number) => {
  const c = CROWNS[stage - 1];
  return c && { ...c, src: `/crowns/${c.id}.svg` };
};
