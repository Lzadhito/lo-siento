import { For } from "solid-js";
import { homeMenus, plateGuide } from "../../content";
import { homeMenuIntro } from "./copy";

/** F17: plate guide and cheap family menus. No numbers without a source. */
export function HomeMenuScreen() {
  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Home menu</h1>
      <div class="card bg-base-200 p-4" aria-label="Plate guide">
        <h2 class="font-bold">Plate guide</h2>
        <ul class="mt-2 flex flex-col gap-1">
          <li>Vegetables: {plateGuide.vegetables}</li>
          <li>Protein: {plateGuide.protein}</li>
          <li>Rice: {plateGuide.rice}</li>
        </ul>
      </div>
      <p class="text-sm opacity-70">{homeMenuIntro}</p>
      <ul class="flex flex-col gap-2">
        <For each={homeMenus}>
          {(m) => (
            <li class="card bg-base-200 p-4">
              <p class="font-medium">{m.name}</p>
            </li>
          )}
        </For>
      </ul>
      <a href="/food" class="btn btn-ghost">
        Back to food
      </a>
    </section>
  );
}
