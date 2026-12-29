import { createSignal, For, Show } from "solid-js";
import { questAction, questsOf, WORKOUT } from "../../content";
import type { Profile } from "../../data/types";
import { AddQuest } from "../profile/AddQuest";
import * as copy from "./copy";

/**
 * FB-077: how to start today, by what the person came for. Several picks: one row to choose from and one gold button
 * that follows it. The 30-minute version is a gym session, so it only shows with the gym. `shortLeads`: after a quiet
 * week the short version gets the gold button.
 */
export function StartButtons(props: { profile: Profile; first: boolean; shortLeads: boolean }) {
  const quests = () => questsOf(props.profile.side_quests);
  const [tapped, setTapped] = createSignal<string | null>(null);
  const quest = () => quests().find((q) => q.id === tapped()) ?? quests()[0]!;
  const gym = () => quest().id === WORKOUT;
  const shortLeads = () => gym() && props.shortLeads;
  return (
    <>
      <Show when={quests().length > 1}>
        <div role="group" aria-label="What are you doing today?" class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          <For each={quests()}>
            {(q) => (
              <button
                type="button"
                class={`btn min-w-24 flex-1 shrink-0 px-2 ${quest().id === q.id ? "btn-primary" : "btn-outline"}`}
                aria-pressed={quest().id === q.id ? "true" : "false"}
                onClick={() => setTapped(q.id)}
              >
                {q.name}
              </button>
            )}
          </For>
        </div>
      </Show>
      <a href={gym() ? "/today" : `/today?do=${quest().id}`} class={`btn btn-lg w-full ${shortLeads() ? "btn-outline" : "btn-primary"}`}>
        {gym() ? (props.first ? copy.startFirst : copy.startToday) : questAction(quest())}
      </a>
      <Show when={gym()}>
        <a href="/today?short=1" class={`btn home-short w-full ${shortLeads() ? "btn-primary" : "btn-outline"}`}>
          {copy.shortOffer}
        </a>
      </Show>
      {/* The new pick leads the gold button, so the next step is right there. */}
      <AddQuest profile={props.profile} onAdd={setTapped} />
    </>
  );
}
