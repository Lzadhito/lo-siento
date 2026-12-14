import "fake-indexeddb/auto";
import { render } from "@solidjs/testing-library";
import { For } from "solid-js";
import { beforeEach, expect, test } from "vitest";
import { db } from "./db";
import { create, list, softDelete } from "./repo";
import { useLiveQuery } from "./useLiveQuery";

function Foods() {
  const foods = useLiveQuery(() => list("my_foods"), []);
  return (
    <ul>
      <For each={foods()}>{(f) => <li>{f.name}</li>}</For>
    </ul>
  );
}

const food = (name: string) => ({ profile_id: "p1", name, kcal: 100, protein_g: 5, use_count: 0 });

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
});

test("a list updates by itself when a row is added or deleted", async () => {
  const { container, findByText, queryByText } = render(() => <Foods />);
  expect(container.querySelectorAll("li")).toHaveLength(0);

  await create("my_foods", food("Tempe"));
  await findByText("Tempe");

  const tahu = await create("my_foods", food("Tahu"));
  await findByText("Tahu");
  expect(container.querySelectorAll("li")).toHaveLength(2);

  await softDelete("my_foods", tahu.id);
  await new Promise((r) => setTimeout(r, 50));
  expect(queryByText("Tahu")).toBeNull();
  expect(container.querySelectorAll("li")).toHaveLength(1);
});
