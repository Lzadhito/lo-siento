import { createEffect, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useLocation, useNavigate } from "@solidjs/router";
import { useProfile } from "../features/profile/profileStore";
import { AvatarMenu } from "./AvatarMenu";
import { RewardMoment } from "../features/achievements/RewardMoment";

// Home holds the training (calendar, today's session), so its icon is a dumbbell.
const items = [
  { href: "/", label: "Home", icon: "M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12" },
  { href: "/food", label: "Food", icon: "M6 3v8a3 3 0 006 0V3M9 3v18M17 3c-2 0-3 3-3 6s1 4 3 4v8" },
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
  const showNav = () => ready() && !onSetup();
  // A tab stays lit on its own sub-screens: the session flow belongs to Home, food screens to Food.
  const homeScreens = ["/today", "/session", "/achievements"];
  const active = (href: string) => {
    const path = location.pathname;
    if (href === "/") return path === "/" || homeScreens.some((p) => path.startsWith(p));
    return path.startsWith(href);
  };

  // Main nav is a tab bar at the top, next to the avatar. Netlify's free plan pins a
  // "Powered by Netlify" badge to the bottom right, so nothing tappable lives down there.
  return (
    <div class="relative min-h-dvh pb-16">
      <Show when={showNav()}>
        <header class="flex items-center gap-3 px-4 pt-3">
          <nav class="tabs tabs-box main-tabs flex-1" aria-label="Main">
            {items.map((item) => (
              <a href={item.href} class={`tab flex-1 gap-2 ${active(item.href) ? "tab-active" : ""}`}>
                <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                  <path d={item.icon} />
                </svg>
                {item.label}
              </a>
            ))}
          </nav>
          <AvatarMenu name={profile()?.display_name} />
        </header>
      </Show>
      <main>
        <Show when={ready()}>{props.children}</Show>
      </main>
      <Show when={showNav() ? profile() : undefined}>{(p) => <RewardMoment profile={p()} />}</Show>
    </div>
  );
}

