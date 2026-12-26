import { For } from "solid-js";
import { Avatar } from "../../app/Avatar";
import { ANSWERS, type Answer } from "../../domain/friends/ask";
import * as copy from "./copy";

/** A friend's "Moving today?" and its three one-tap answers, all the same size: "Next time" is as welcome as "I'm in". */
export function QuestionCard(props: { name: string; avatar?: string | null; question: string; onAnswer: (a: Answer) => void }) {
  return (
    <div class="card gap-3 bg-base-200 p-4" aria-label={copy.questionFrom(props.name)}>
      <span class="flex items-center gap-3">
        <Avatar name={props.name} avatar={props.avatar} />
        <span class="flex min-w-0 flex-col">
          <span class="text-sm">{copy.questionFrom(props.name)}</span>
          <span class="text-lg font-bold">{props.question}</span>
        </span>
      </span>
      <div class="flex flex-col gap-2">
        <For each={ANSWERS}>
          {(a) => (
            <button type="button" class="btn w-full" onClick={() => props.onAnswer(a)}>
              {copy.ANSWER_LABELS[a]}
            </button>
          )}
        </For>
      </div>
    </div>
  );
}
