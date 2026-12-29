import { createEffect, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useLocation, useNavigate } from "@solidjs/router";
import { useProfile } from "../features/profile/profileStore";
import { BottomNav, hasBottomNav } from "./BottomNav";
import { AvatarMenu } from "./AvatarMenu";
import { cameBackFromGoogle, signInProblem } from "../data/authReturn";
import { awaitingRestore, syncState } from "../data/syncRunner";
import { gate } from "./gate";
import { InstallToast } from "./InstallToast";
import { isInstalled, type InstallPrompt } from "./install";
import { RewardMoment } from "../features/achievements/RewardMoment";

export function Layout(props: { children?: JSX.Element; install?: InstallPrompt }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { loading, profile } = useProfile();
  const view = () =>
    gate({
      loading: loading(),
      hasProfile: !!profile(),
      path: location.pathname,
      signingIn: cameBackFromGoogle && !syncState().ready,
      loginFirst: awaitingRestore() || signInProblem() !== null,
      choosing: !!syncState().choice,
      installed: isInstalled(),
    });

  createEffect(
    () => view().to,
    (to) => {
      if (to) navigate(to, { replace: true });
    },
  );

  const ready = () => view().show;
  const fullScreen = () => ["/welcome", "/setup", "/login"].some((p) => location.pathname.startsWith(p));
  const showNav = () => ready() && !fullScreen();
  // The session screen keeps its own header (step count) at the top right, so the avatar steps aside there.
  const showAvatar = () => showNav() && !location.pathname.startsWith("/session");
  const showBottomNav = () => showNav() && hasBottomNav(location.pathname);
  // The avatar sits in the title row of each screen, so it takes no extra height.
  // The Home and Food tabs live under those two screens' titles (MainTabs).
  return (
    <div class={`relative min-h-dvh ${showBottomNav() ? "pb-[calc(5.5rem+env(safe-area-inset-bottom))]" : "pb-16"}`}>
      <Show when={showAvatar() ? profile() : undefined}>
        {(p) => (
          <header class="absolute top-3.5 right-4 z-10">
            <AvatarMenu profile={p()} />
          </header>
        )}
      </Show>
      <main>
        <Show when={ready()}>{props.children}</Show>
      </main>
      {/* The install offer shows on Home only: not on the setup or login screens, not mid-workout. */}
      <Show when={ready() && location.pathname === "/" && profile() ? props.install : undefined}>
        {(prompt) => <InstallToast prompt={prompt()} />}
      </Show>
      <Show when={showBottomNav()}>
        <BottomNav />
      </Show>
      <Show when={showNav() ? profile() : undefined}>{(p) => <RewardMoment profile={p()} />}</Show>
    </div>
  );
}

