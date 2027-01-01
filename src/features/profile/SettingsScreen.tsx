import { Show } from "solid-js";
import { useProfile } from "./profileStore";
import { AccountCard } from "../partner/AccountCard";
import { DeleteAccount } from "../login/DeleteAccount";
import { DownloadData } from "./DownloadData";
import { ThemePicker } from "./ThemePicker";
import { NotifyCard } from "../notify/NotifyCard";
import type { Profile } from "../../data/types";
import { TimerAlertSwitch } from "../timer/TimerAlertSwitch";
import { ISTIQAMAH_URL, istiqamah } from "../istiqamah/links";
import { PageTitle } from "../../app/PageTitle";

/** Account settings, opened from the avatar menu at the top right. */
export function SettingsScreen() {
  const { profile } = useProfile();
  return (
    <section class="flex flex-col gap-4 p-4">
      <PageTitle>Settings</PageTitle>
      <Show when={profile()}>{(p) => <SettingsBody profile={p()} />}</Show>
    </section>
  );
}

function SettingsBody(props: { profile: Profile }) {
  return (
    <>
      <AccountCard />
      <a href="/friends" class="btn btn-outline">
        Friends
      </a>
      <a href="/profile?tab=details" class="btn btn-outline">
        What friends see
      </a>
      <TimerAlertSwitch />
      <NotifyCard profile={props.profile} />
      <ThemePicker />
      <a href={ISTIQAMAH_URL} target="_blank" rel="noreferrer" aria-label={istiqamah.name} class="flex items-center gap-3 rounded-box border border-base-300 p-3">
        <img src="/istiqamah.svg" alt="" class="size-10 shrink-0 rounded-xl" />
        <span class="grow">
          <span class="block text-sm opacity-70">{istiqamah.also}</span>
          <span class="block font-bold">{istiqamah.name}</span>
          <span class="block text-sm">{istiqamah.tagline}</span>
        </span>
        <span aria-hidden="true">↗</span>
      </a>
      <DownloadData profile={props.profile} />
      <DeleteAccount />
      <p class="text-center text-xs opacity-70">
        Body part icons: game-icons.net,{" "}
        <a class="link" href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">
          CC BY 3.0
        </a>
        , cropped
      </p>
    </>
  );
}

