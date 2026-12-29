import { onCleanup, Show } from "solid-js";
import { syncState } from "../data/syncRunner";
import type { Profile } from "../data/types";
import { unsentWarning } from "../features/partner/copy";
import { useSignOut } from "../features/partner/useSignOut";
import { useCrown } from "../features/quest/useCrown";
import { Avatar } from "./Avatar";

/** Avatar at the top right. Tapping it opens a small menu: Profile, Achievements, Settings or Sign out. */
export function AvatarMenu(props: { profile: Profile }) {
  const crown = useCrown(props.profile.id);
  let menu: HTMLDetailsElement | undefined;
  const { unsent, tap, reset } = useSignOut();
  const close = () => {
    menu?.removeAttribute("open");
    reset(); // a warning seen earlier must not turn the next tap into "anyway"
  };

  // Tapping anywhere outside the menu closes it.
  const onOutside = (e: PointerEvent) => {
    if (menu && !menu.contains(e.target as Node)) close();
  };
  document.addEventListener("pointerdown", onOutside);
  onCleanup(() => document.removeEventListener("pointerdown", onOutside));

  return (
    <details ref={menu} class="dropdown dropdown-end">
      <summary role="button" class="cursor-pointer list-none" aria-label="Profile and settings">
        <Avatar name={props.profile.display_name} avatar={props.profile.avatar} crown={crown()} />
      </summary>
      <ul class="menu dropdown-content z-20 mt-2 w-48 rounded-box bg-base-100 p-2 shadow-lg">
        <li>
          <a href="/profile" class="py-3 text-base" onClick={close}>
            Profile
          </a>
        </li>
        <li>
          <a href="/achievements" class="py-3 text-base" onClick={close}>
            Achievements
          </a>
        </li>
        <li>
          <a href="/settings" class="py-3 text-base" onClick={close}>
            Settings
          </a>
        </li>
        <Show when={syncState().signedIn}>
          <li>
            <button type="button" class="py-3 text-base" onClick={() => void tap()}>
              {unsent() !== null ? "Sign out anyway" : "Sign out"}
            </button>
          </li>
          <Show when={unsent() !== null}>
            <li>
              <p class="text-xs">{unsentWarning(unsent()!)}</p>
            </li>
          </Show>
        </Show>
      </ul>
    </details>
  );
}
