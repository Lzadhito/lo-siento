import { createEffect, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useLocation, useNavigate } from "@solidjs/router";
import { useProfile } from "../features/profile/profileStore";

const items = [
  { href: "/", label: "Home", icon: "M3 11l9-8 9 8v10h-6v-6H9v6H3z" },
  { href: "/food", label: "Food", icon: "M6 3v8a3 3 0 006 0V3M9 3v18M17 3c-2 0-3 3-3 6s1 4 3 4v8" },
  { href: "/progress", label: "Progress", icon: "M4 20V10M10 20V4M16 20v-8M22 20H2" },
];

export function Layout(props: { children?: JSX.Element }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { loading, profile } = useProfile();
  const onSetup = () => location.pathname.startsWith("/setup");

  // No profile yet: only the setup screen is reachable. With a profile, setup is not needed.
  createEffect(
    () => ({ loading: loading(), hasProfile: !!profile(), onSetup: onSetup() }),
    ({ loading, hasProfile, onSetup }) => {
      if (loading) return;
      if (!hasProfile && !onSetup) navigate("/setup", { replace: true });
      if (hasProfile && onSetup) navigate("/", { replace: true });
    },
  );

  const ready = () => !loading() && (!!profile() || onSetup());
  const showDock = () => ready() && !onSetup();
  // The session screen keeps its own header (step count) at the top right, so the avatar steps aside there.
  const showAvatar = () => showDock() && !location.pathname.startsWith("/session");

  return (
    <div class="relative min-h-dvh pb-24">
      <Show when={showAvatar()}>
        {/* Sits in the title row of each screen, so it takes no extra height. */}
        <header class="absolute top-2.5 right-4 z-10">
          <a href="/profile" class="avatar avatar-placeholder" aria-label="Profile and settings">
            <div class="w-11 rounded-full bg-neutral text-neutral-content">
              <span class="text-lg font-bold" aria-hidden="true">
                {initial(profile()?.display_name)}
              </span>
            </div>
          </a>
        </header>
      </Show>
      <main>
        <Show when={ready()}>{props.children}</Show>
      </main>
      <Show when={showDock()}>
        <nav class="dock dock-lg" aria-label="Main">
          {items.map((item) => (
            <a href={item.href}>
              <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d={item.icon} />
              </svg>
              <span class="dock-label">{item.label}</span>
            </a>
          ))}
        </nav>
      </Show>
    </div>
  );
}

/** First letter of the name for the avatar, or a neutral dot when there is none. */
export function initial(name: string | undefined): string {
  const first = name?.trim().charAt(0);
  return first ? first.toUpperCase() : "·";
}
