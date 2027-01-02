import { createEffect, createSignal, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { readTraining } from "../session/history";
import * as copy from "./copy";
import { initial } from "../../app/Avatar";
import { renderStory } from "./storyCard";
import { storyOf, type Story } from "./storyData";

/**
 * FB-096, FB-098: one tap from a finished session to the phone's share menu, where Instagram is listed. A web app can't
 * open a story itself. A phone that can't share files saves the picture instead.
 */
export function StoryButton(props: { profile: Profile; sessionId: string; class: string }) {
  const story = useLiveQuery<Story | null>(async () => storyOf(await readTraining(props.profile.id), props.sessionId, props.profile.sessions_per_week), null);
  /** Made before the tap: iPhone only opens the share menu straight from a tap. */
  const [file, setFile] = createSignal<File | null>(null);
  const [failed, setFailed] = createSignal(false);
  createEffect(
    () => [story(), props.profile.avatar] as const,
    ([c, avatar]) => {
      if (!c) return;
      const who = { avatar, letter: initial(props.profile.display_name) };
      void renderStory(document.createElement("canvas"), c, who).then(setFile, () => setFailed(true));
    },
  );
  const canShare = () => !!file() && !!navigator.canShare?.({ files: [file()!] });
  const send = () => {
    const f = file()!;
    // Closing the share menu without picking an app also ends up here, and needs no message.
    if (canShare()) return void navigator.share({ files: [f] }).catch(() => undefined);
    const url = URL.createObjectURL(f);
    const a = document.createElement("a");
    a.href = url;
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <Show when={!failed()}>
      <button type="button" class={`btn ${props.class}`} disabled={!file()} onClick={send}>
        {file() && !canShare() ? copy.storySave : copy.storyShare}
      </button>
    </Show>
  );
}
