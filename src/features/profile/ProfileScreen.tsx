import { createSignal, Show } from "solid-js";
import { useLocation } from "@solidjs/router";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { BodyWeightCard } from "../body/BodyWeight";
import { FriendSharing } from "../friends/FriendSharing";
import { ConsistencyCard } from "../progress/ConsistencyCard";
import { readProgress, type Progress } from "../progress/data";
import { ProgressCards } from "../progress/ProgressCards";
import { ShareProgress } from "../progress/ShareProgress";
import { AvatarPicker } from "./AvatarPicker";
import { ProfileForm } from "./ProfileForm";
import { PermanentSwaps } from "../session/PermanentSwaps";
import { SideQuestPicker } from "./SideQuestPicker";
import { useProfile } from "./profileStore";
import { PageTitle } from "../../app/PageTitle";

/** Profile page, opened from the avatar menu at the top right. FB-053: your progress first, your details (?tab=details) second. */
export function ProfileScreen() {
  const { profile } = useProfile();
  const location = useLocation();
  const details = () => new URLSearchParams(location.search).get("tab") === "details";
  const tab = (href: string, label: string, on: () => boolean) => (
    <a href={href} class={`tab flex-1 ${on() ? "tab-active" : ""}`} aria-current={on() ? "page" : undefined}>
      {label}
    </a>
  );
  return (
    <section class="flex flex-col gap-4 p-4">
      <PageTitle>Profile</PageTitle>
      <nav class="tabs tabs-box main-tabs w-full" aria-label="Profile">
        {tab("/profile", "Progress", () => !details())}
        {tab("/profile?tab=details", "My details", details)}
      </nav>
      <Show when={profile()}>
        {(p) => (
          <Show when={details()} fallback={<MyProgress profile={p()} />}>
            <Details profile={p()} />
          </Show>
        )}
      </Show>
    </section>
  );
}

function MyProgress(props: { profile: Profile }) {
  const data = useLiveQuery<Progress | null>(() => readProgress(props.profile), null);
  return (
    <Show when={data()}>
      {(d) => (
        <>
          <ShareProgress profile={props.profile} data={d()} />
          <ConsistencyCard data={d()} />
          <BodyWeightCard profile={props.profile} />
          <ProgressCards profile={props.profile} />
        </>
      )}
    </Show>
  );
}

function Details(props: { profile: Profile }) {
  const [saved, setSaved] = createSignal(false);
  return (
    <>
      <Show when={saved()}>
        <div role="status" class="alert alert-success">
          Saved.
        </div>
      </Show>
      <AvatarPicker profile={props.profile} />
      <SideQuestPicker profile={props.profile} />
      <FriendSharing profile={props.profile} />
      <ProfileForm initial={props.profile} submitLabel="Save" onSaved={() => setSaved(true)} />
      <PermanentSwaps profile={props.profile} />
    </>
  );
}
