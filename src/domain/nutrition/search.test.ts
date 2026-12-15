import { expect, test } from "vitest";
import { normalize, search } from "./search";

const items = [{ name: "Tempe goreng" }, { name: "Tahu goreng" }, { name: "Nasi putih", aliases: ["white rice"] }, { name: "Orek tempe" }];

test("normalize", () => expect(normalize("  Café  Latte ")).toBe("cafe latte"));
test("prefix of any word, name-start first", () => {
  expect(search(items, "tem").map((i) => i.name)).toEqual(["Tempe goreng", "Orek tempe"]);
});
test("all words must match", () => expect(search(items, "goreng ta").map((i) => i.name)).toEqual(["Tahu goreng"]));
test("aliases", () => expect(search(items, "rice").map((i) => i.name)).toEqual(["Nasi putih"]));
test("empty query", () => expect(search(items, "  ")).toEqual([]));
