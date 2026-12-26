import { describe, expect, test } from "vitest";
import { allExercises, exerciseMedia, photosFor } from "./index";

// Files under public/ are served from "/", so "/public/media/x" is served as "/media/x".
const onDisk = new Set(
  Object.keys(import.meta.glob("/public/media/exercises/*/*.{webp,svg}")).map((f) => f.replace(/^\/public/, "")),
);

describe("exercise media", () => {
  test("every exercise and replacement has an entry (a folder or an explicit null)", () => {
    for (const e of allExercises) expect(Object.hasOwn(exerciseMedia, e.id), e.id).toBe(true);
  });

  test("no entry for an exercise that doesn't exist", () => {
    const ids = new Set(allExercises.map((e) => e.id));
    for (const id of Object.keys(exerciseMedia)) expect(ids.has(id), id).toBe(true);
  });

  test("the photo folder is found", () => {
    expect(onDisk.size).toBeGreaterThan(40);
  });

  test("every mapped folder has a start and end photo on disk", () => {
    for (const e of allExercises) {
      const p = photosFor(e.id);
      if (!p) continue;
      expect(onDisk.has(decodeURIComponent(p.start)), p.start).toBe(true);
      expect(onDisk.has(decodeURIComponent(p.end)), p.end).toBe(true);
    }
  });

  test("every photo on disk is used", () => {
    const used = new Set(Object.values(exerciseMedia).filter(Boolean));
    for (const f of onDisk) expect(used.has(f.split("/")[3]!), f).toBe(true);
  });

  test("no exercise is left without a picture", () => {
    expect(allExercises.filter((e) => !photosFor(e.id)).map((e) => e.id)).toEqual([]);
  });

  test("photosFor gives a photo pair, a marked drawing pair, or null", () => {
    expect(photosFor("no_such_exercise")).toBeNull();
    expect(photosFor("leg_press")).toEqual({
      start: "/media/exercises/Leg_Press/0.webp",
      end: "/media/exercises/Leg_Press/1.webp",
      drawn: false,
    });
    expect(photosFor("bird_dog")).toEqual({
      start: "/media/exercises/Drawing_Bird_Dog/0.svg",
      end: "/media/exercises/Drawing_Bird_Dog/1.svg",
      drawn: true,
    });
  });
});
