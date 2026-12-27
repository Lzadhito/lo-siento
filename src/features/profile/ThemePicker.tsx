import { createSignal, For } from "solid-js";
import { DARK_THEME, LIGHT_THEME, PALETTES, readPalette, readTheme, savePalette, saveTheme } from "../../app/theme";

/** FB-012, FB-063: the app's colors, and light or dark, on this phone. Blue and light by default. */
export function ThemePicker() {
  const [dark, setDark] = createSignal(readTheme() === DARK_THEME);
  const flip = (on: boolean) => {
    saveTheme(on ? DARK_THEME : LIGHT_THEME);
    setDark(on);
  };
  const picked = readPalette();
  return (
    <div class="space-y-4 rounded-box border border-base-300 p-3">
      <div role="radiogroup" aria-label="Color" class="grid grid-cols-5">
        <For each={PALETTES}>
          {(p) => (
            <label class="flex cursor-pointer flex-col items-center gap-2 py-1 text-sm">
              <input
                type="radio"
                name="palette"
                class="sr-only"
                checked={p.id === picked}
                onChange={() => savePalette(p.id)}
              />
              <span class="swatch" data-palette={p.id} aria-hidden="true" />
              {p.label}
            </label>
          )}
        </For>
      </div>
      <label class="label flex w-full cursor-pointer justify-between gap-3 whitespace-normal">
        <span>
          <span class="block font-medium text-base-content">Dark mode</span>
          <span class="block text-sm">Just for this phone.</span>
        </span>
        <input
          type="checkbox"
          role="switch"
          class="toggle shrink-0"
          checked={dark()}
          onChange={(e) => flip(e.currentTarget.checked)}
        />
      </label>
    </div>
  );
}
