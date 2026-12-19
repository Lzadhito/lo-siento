import { createEffect, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useLocation, useNavigate } from "@solidjs/router";
import { useProfile } from "../features/profile/profileStore";
import { AvatarMenu } from "./AvatarMenu";
import { RewardMoment } from "../features/achievements/RewardMoment";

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
  // The session screen keeps its own header (step count) at the top right, so the avatar steps aside there.
  const showAvatar = () => showNav() && !location.pathname.startsWith("/session");
  // The avatar sits in the title row of each screen, so it takes no extra height.
  // The Home and Food tabs live under those two screens' titles (MainTabs).
  return (
    <div class="relative min-h-dvh pb-16">
      <Show when={showAvatar()}>
        <header class="absolute top-2.5 right-4 z-10">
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

