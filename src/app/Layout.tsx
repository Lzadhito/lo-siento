import { createEffect, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useLocation, useNavigate } from "@solidjs/router";
import { useProfile } from "../features/profile/profileStore";

const items = [
  { href: "/", label: "Home", icon: "M3 11l9-8 9 8v10h-6v-6H9v6H3z" },
  { href: "/food", label: "Food", icon: "M6 3v8a3 3 0 006 0V3M9 3v18M17 3c-2 0-3 3-3 6s1 4 3 4v8" },
  { href: "/progress", label: "Progress", icon: "M4 20V10M10 20V4M16 20v-8M22 20H2" },
  { href: "/profile", label: "Profile", icon: "M12 12a5 5 0 100-10 5 5 0 000 10zm-9 10a9 9 0 0118 0z" },
  { href: "/settings", label: "Settings", icon: "M4 6h16M4 12h16M4 18h16" },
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

  return (
    <div class="min-h-dvh pb-24">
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
