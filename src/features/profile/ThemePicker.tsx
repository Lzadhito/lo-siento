import { createSignal, For } from "solid-js";
import { readTheme, saveTheme, THEMES, type ThemeId } from "../../app/theme";

/** FB-012: the app's look on this phone. */
export function ThemePicker() {
  const [theme, setTheme] = createSignal<ThemeId>(readTheme());
  const pick = (id: ThemeId) => {
    saveTheme(id);
    setTheme(id);
  };
  return (
    <div class="flex flex-col gap-2 rounded-box border border-base-300 p-3" role="radiogroup" aria-label="Look">
      <span class="font-medium">Look</span>
      <span class="text-sm">Just for this phone.</span>
      <div class="grid grid-cols-2 gap-2">
        <For each={THEMES}>
          {(t) => (
            <button
              type="button"
              role="radio"
              aria-checked={String(theme() === t.id) as "true" | "false"}
              class={`btn btn-lg ${theme() === t.id ? "btn-primary" : "btn-outline"}`}
              onClick={() => pick(t.id)}
            >
              {t.label}
            </button>
          )}
        </For>
      </div>
    </div>
  );
}
