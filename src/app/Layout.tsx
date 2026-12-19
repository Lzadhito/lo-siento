import { createEffect, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useLocation, useNavigate } from "@solidjs/router";
import { useProfile } from "../features/profile/profileStore";
import { AvatarMenu } from "./AvatarMenu";
import { RewardMoment } from "../features/achievements/RewardMoment";

const items = [
  { href: "/", label: "Home", icon: "M3 11l9-8 9 8v10h-6v-6H9v6H3z" },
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
  const showDock = () => ready() && !onSetup();
  // The session screen keeps its own header (step count) at the top right, so the avatar steps aside there.
  const showAvatar = () => showDock() && !location.pathname.startsWith("/session");

  return (
    <div class="relative min-h-dvh pb-24">
      <Show when={showAvatar()}>
        {/* Sits in the title row of each screen, so it takes no extra height. */}
        <header class="absolute top-2.5 right-4 z-10">
          <AvatarMenu name={profile()?.display_name} />
        </header>
      </Show>
      <main>
        <Show when={ready()}>{props.children}</Show>
      </main>
      <Show when={showDock() ? profile() : undefined}>{(p) => <RewardMoment profile={p()} />}</Show>
      <Show when={showDock()}>
        {/* A floating pill on the left: Netlify's free plan pins a "Powered by Netlify" badge to the bottom right. */}
        <nav class="dock dock-pill" aria-label="Main">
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

