import { customPackage, findPackage, packages, type WorkoutPackage } from "./packages";

// FB-090: the parts of each package's shield (docs/RULES.md "Shields"). A finished workout paints the first unpainted part
// that lists its session id. Labels show on the shield and in docs/CONTENT.md.

export type ShieldIcon =
  | "chest" | "legs" | "arms" | "upper" | "core" | "back"
  | "lift" | "ladder" | "side" | "push" | "pull" | "strong"
  | "1" | "2" | "3" | "4";

export type Part = { label: string; icon: ShieldIcon; ids: readonly string[] };

export type ShieldDef = {
  /** The package this shield belongs to; "full_body" for sessions A and B. */
  key: string;
  name: string;
  parts: readonly Part[];
  /** Days with names can be picked on the shield; Full body and My plan only show progress. */
  pick: boolean;
};

/** A and B have no session id. */
export const FULL_BODY = "full_body";

const ids = (pkg: string, ...n: number[]) => n.map((i) => `${pkg}_${i}`);
const part = (label: string, icon: ShieldIcon, ...list: string[]): Part => ({ label, icon, ids: list });
const count = (key: string, name: string, list: readonly string[]): ShieldDef => ({
  key,
  name,
  pick: false,
  parts: (["1", "2", "3", "4"] as const).map((n) => part(n, n, ...list)),
});

export const shields: readonly ShieldDef[] = [
  count(FULL_BODY, "Full body", [FULL_BODY]),
  {
    key: "upper_lower",
    name: "Full body split",
    pick: true,
    parts: [
      part("Chest", "chest", ...ids("upper_lower", 1)),
      // The old Glutes day (upper_lower_4) counts as Legs.
      part("Legs", "legs", ...ids("upper_lower", 2, 4)),
      part("Back", "back", ...ids("upper_lower", 3)),
      part("Arms", "arms", ...ids("upper_lower", 5)),
    ],
  },
  {
    key: "functional",
    name: "Functional",
    pick: true,
    parts: [
      part("Lift", "lift", ...ids("functional", 1), ...ids("gentle", 1)),
      part("Climb", "ladder", ...ids("functional", 2), ...ids("gentle", 2)),
      part("One side", "side", ...ids("functional", 3)),
    ],
  },
  {
    key: "functional_split",
    name: "Functional split",
    pick: true,
    parts: [
      part("Push", "push", ...ids("functional_split", 1)),
      part("Climb", "ladder", ...ids("functional_split", 2)),
      part("Pull", "pull", ...ids("functional_split", 3)),
      part("Carry", "lift", ...ids("functional_split", 4)),
    ],
  },
  {
    key: "calisthenics",
    name: "Calisthenics",
    pick: true,
    // Newcomer and Experienced paint the same parts.
    parts: [
      part("Push", "push", ...ids("calisthenics", 1), ...ids("calisthenics_pro", 1)),
      part("Pull", "strong", ...ids("calisthenics", 2), ...ids("calisthenics_pro", 2)),
      part("All", "upper", ...ids("calisthenics", 3), ...ids("calisthenics_pro", 3)),
    ],
  },
  {
    key: "push_pull",
    name: "Push & Pull",
    pick: true,
    parts: [
      part("Push", "push", ...ids("push_pull", 1, 3)),
      part("Pull", "pull", ...ids("push_pull", 2, 4)),
      part("Push", "push", ...ids("push_pull", 1, 3)),
      part("Pull", "pull", ...ids("push_pull", 2, 4)),
    ],
  },
  {
    key: "shoulders_back",
    name: "Aesthetics: Shoulders & Chest",
    pick: true,
    parts: [
      part("Width", "chest", ...ids("shoulders_back", 1)),
      part("Thick", "upper", ...ids("shoulders_back", 2)),
      part("Both", "arms", ...ids("shoulders_back", 3)),
    ],
  },
  {
    key: "glutes_legs",
    name: "Aesthetics: Legs & Glutes",
    pick: true,
    parts: [
      part("Glutes", "legs", ...ids("glutes_legs", 1)),
      part("Thighs", "legs", ...ids("glutes_legs", 2)),
      part("Torso", "core", ...ids("glutes_legs", 3)),
    ],
  },
  count("custom", "My plan", customPackage.sessions.map((s) => s.id)),
];

/** The shield of the package someone follows: Full body without one, and the harder level shares its package's. */
export function shieldFor(packageId: string | null | undefined): ShieldDef {
  const pkg: WorkoutPackage | undefined = findPackage(packageId);
  const key = pkg ? (pkg.levelOf ?? pkg.id) : FULL_BODY;
  return shields.find((s) => s.key === key)!;
}

/** The part a session of a package counts as, by its label (for the day rounds). */
export const partOf = (def: ShieldDef, sessionId: string) => def.parts.find((p) => p.ids.includes(sessionId));

/** Every session id a package has ever had, for the content test. */
export const allSessionIds = () =>
  packages.flatMap((p) => [...p.sessions.map((s) => s.id), ...(p.retired?.map((r) => r.session.id) ?? [])]);
