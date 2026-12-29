import type { Answer } from "../../domain/friends/ask";
import { Avatar } from "../../app/Avatar";
import { Hills } from "./FeedCard";
import * as copy from "./copy";

/** FB-083: a friend poked me. Never says how long it has been. */
export function PokeCard(props: { name: string; avatar?: string | null; onAnswer: (a: Answer) => void }) {
  const button = (a: Answer, look: string) => (
    <button type="button" class={`btn ${look}`} onClick={() => props.onAnswer(a)}>
      {copy.ANSWER_LABELS[a]}
    </button>
  );
  return (
    <div class="card overflow-hidden bg-base-200" aria-label={copy.pokedYou(props.name)}>
      <Hills wide look="quiet" class="h-40 border-b-3 border-(--ink)">
        <span class="poke-hand text-6xl">👉</span>
        <Avatar name={props.name} avatar={props.avatar} size="large" />
      </Hills>
      <div class="flex flex-col gap-3 p-4">
        <span class="flex flex-col">
          <h2 class="text-2xl leading-tight wrap-anywhere">{copy.pokedYou(props.name)}</h2>
          <span>{copy.pokeAsks}</span>
        </span>
        {button("in", "btn-primary w-full")}
        <span class="flex gap-2">
          {button("later", "flex-1 whitespace-nowrap")}
          {button("next", "flex-1 whitespace-nowrap")}
        </span>
      </div>
    </div>
  );
}
