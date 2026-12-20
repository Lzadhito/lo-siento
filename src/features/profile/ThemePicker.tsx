import { createSignal } from "solid-js";
import { DARK_THEME, LIGHT_THEME, readTheme, saveTheme } from "../../app/theme";

/** FB-012 / 20 Dec: light or dark on this phone. One switch, off (light) by default. */
export function ThemePicker() {
  const [dark, setDark] = createSignal(readTheme() === DARK_THEME);
  const flip = (on: boolean) => {
    saveTheme(on ? DARK_THEME : LIGHT_THEME);
    setDark(on);
  };
  return (
    <label class="label flex w-full cursor-pointer justify-between gap-3 whitespace-normal rounded-box border border-base-300 p-3">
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
  );
}
