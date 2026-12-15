import { describe, expect, test } from "vitest";
import { DEFAULT_ACTIVITY_FACTOR, makeProfileSchema } from "./profileSchema";

const schema = makeProfileSchema(2026);

const valid = {
  display_name: "Rina",
  sex: "F",
  birth_year: 1993,
  height_cm: 153,
  weight_kg: 65,
  sessions_per_week: 2,
  level: "starting",
};

const errorPaths = (input: unknown) => {
  const r = schema.safeParse(input);
  return r.success ? [] : r.error.issues.map((i) => i.path.join("."));
};

describe("profile schema", () => {
  test("accepts a valid profile and fills defaults", () => {
    const r = schema.safeParse(valid);
    expect(r.success).toBe(true);
    expect(r.data).toMatchObject({
      activity_factor: DEFAULT_ACTIVITY_FACTOR,
      share_with_partner: false,
      is_pregnant_or_breastfeeding: false,
    });
  });

  test("default activity factor is 1.375 (docs/RULES.md)", () => {
    expect(DEFAULT_ACTIVITY_FACTOR).toBe(1.375);
  });

  test.each(["display_name", "sex", "birth_year", "height_cm", "weight_kg", "sessions_per_week", "level"])(
    "%s is required",
    (field) => {
      const input: Record<string, unknown> = { ...valid };
      delete input[field];
      expect(errorPaths(input)).toContain(field);
    },
  );

  test("the level sets the starting-load tier (FB-003)", () => {
    expect(schema.parse({ ...valid, level: "starting" }).tier).toBe("tier_2");
    expect(schema.parse({ ...valid, level: "steady" }).tier).toBe("tier_1");
    expect(schema.parse({ ...valid, level: "strong" }).tier).toBe("tier_1");
    expect(errorPaths({ ...valid, level: "expert" })).toContain("level");
  });

  test("no person label is needed, and an old profile's label still reads", () => {
    expect(schema.parse(valid).who).toBeUndefined();
    expect(schema.parse({ ...valid, who: "partner" }).who).toBe("partner");
  });

  test("a blank name is rejected", () => {
    expect(errorPaths({ ...valid, display_name: "   " })).toContain("display_name");
  });

  test("sharing with the partner is off unless asked", () => {
    expect(schema.parse(valid).share_with_partner).toBe(false);
  });

  test("birth year goes through the birth year rules", () => {
    expect(errorPaths({ ...valid, birth_year: 2020 })).toContain("birth_year");
    expect(errorPaths({ ...valid, birth_year: 2030 })).toContain("birth_year");
    expect(errorPaths({ ...valid, birth_year: 1800 })).toContain("birth_year");
  });

  test("sessions per week is a whole number from 1 to 7", () => {
    expect(errorPaths({ ...valid, sessions_per_week: 0 })).toContain("sessions_per_week");
    expect(errorPaths({ ...valid, sessions_per_week: 8 })).toContain("sessions_per_week");
    expect(errorPaths({ ...valid, sessions_per_week: 2.5 })).toContain("sessions_per_week");
  });

  test("height and weight must be believable", () => {
    expect(errorPaths({ ...valid, height_cm: 15 })).toContain("height_cm");
    expect(errorPaths({ ...valid, weight_kg: 0 })).toContain("weight_kg");
  });

  test("the pregnant/breastfeeding flag is kept for female profiles", () => {
    expect(schema.parse({ ...valid, is_pregnant_or_breastfeeding: true }).is_pregnant_or_breastfeeding).toBe(true);
  });

  test("the flag is forced off for male profiles", () => {
    const r = schema.parse({ ...valid, sex: "M", is_pregnant_or_breastfeeding: true });
    expect(r.is_pregnant_or_breastfeeding).toBe(false);
  });
});
