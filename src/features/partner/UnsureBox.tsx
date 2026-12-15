import { createSignal, For, Show } from "solid-js";
import { create, list } from "../../data/repo";
import type { Doubt, Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import * as copy from "./copy";

/** F11 "I'm unsure": a question about this exercise, saved offline, sent with the next sync. Sending it shares it. */
export function UnsureBox(props: { profile: Profile; exerciseId: string }) {
  const doubts = useLiveQuery<Doubt[]>(() => list("doubts", (d) => d.profile_id === props.profile.id && d.exercise_id === props.exerciseId), []);
  const [open, setOpen] = createSignal(false);
  const [text, setText] = createSignal("");
  return (
    <div class="flex flex-col gap-2">
      <For each={doubts()}>
        {(d) => (
          <div class="rounded-box border border-base-300 p-2 text-sm">
            <p>{d.question}</p>
            <p class="opacity-70">{d.reply ? `Reply: ${d.reply}` : "Waiting for a reply"}</p>
          </div>
        )}
      </For>
      <Show
        when={open()}
        fallback={
          <button type="button" class="btn btn-ghost btn-sm self-start" onClick={() => setOpen(true)}>
            {copy.unsureLabel}
          </button>
        }
      >
        <textarea class="textarea w-full" aria-label="Your question" placeholder="What feels off?" value={text()} onInput={(e) => setText(e.currentTarget.value)} />
        <p class="text-xs opacity-70">{copy.unsureHelp}</p>
        <button
          type="button"
          class="btn btn-sm self-start"
          disabled={!text().trim()}
          onClick={async () => {
            const q = text().trim();
            setText("");
            setOpen(false);
            await create("doubts", { profile_id: props.profile.id, exercise_id: props.exerciseId, question: q, reply: null, replied_at: null });
          }}
        >
          Send question
        </button>
      </Show>
    </div>
  );
}
