/**
 * FB-051: the ready-made avatars, drawn by scripts/avatars.mjs into public/avatars.
 * The id is saved on the profile: never rename or remove one.
 */
export const AVATARS = [
  { id: "fox", label: "Fox" },
  { id: "cat", label: "Cat" },
  { id: "bear", label: "Bear" },
  { id: "panda", label: "Panda" },
  { id: "bunny", label: "Bunny" },
  { id: "frog", label: "Frog" },
  { id: "tiger", label: "Tiger" },
  { id: "lion", label: "Lion" },
  { id: "penguin", label: "Penguin" },
  { id: "koala", label: "Koala" },
  { id: "dog", label: "Dog" },
  { id: "owl", label: "Owl" },
  { id: "raccoon", label: "Raccoon" },
  { id: "duck", label: "Duck" },
  { id: "goat", label: "Goat" },
] as const;

/** The image for a saved id. Undefined when none is picked, or when a newer app version saved one this version doesn't know. */
export const avatarSrc = (id: string | null | undefined): string | undefined =>
  AVATARS.some((a) => a.id === id) ? `/avatars/${id}.svg` : undefined;
