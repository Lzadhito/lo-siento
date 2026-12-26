import { onCleanup } from "solid-js";
import type { Profile } from "../data/types";
import { useCrown } from "../features/quest/useCrown";
import { Avatar } from "./Avatar";

/** Avatar at the top right. Tapping it opens a small menu: Profile, Friends, Achievements or Settings. */
export function AvatarMenu(props: { profile: Profile }) {
  const crown = useCrown(props.profile.id);
  let menu: HTMLDetailsElement | undefined;
  const close = () => menu?.removeAttribute("open");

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
          <a href="/friends" class="py-3 text-base" onClick={close}>
            Friends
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
      </ul>
    </details>
  );
}
