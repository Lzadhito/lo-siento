import { For, Show } from "solid-js";
import { Avatar } from "../../app/Avatar";
import type { FriendEntry, Person, Race } from "../../data/types";
import { racesOn, racesToAnswer, racesWaiting } from "../../domain/friends/race";
import { LeaveRace, RaceAsk, RaceCard, type RaceAct } from "./RaceCards";
import { RaceRoad } from "./RaceRoad";
import * as copy from "./copy";
import type { Walk } from "./walk";

/** FB-083: always there. Without a race it shows the empty road and one button. */
export function RaceTab(props: { races: Race[]; friends: FriendEntry[]; me: Pick<Person, "display_name" | "avatar">; person: (id: string) => Pick<Person, "display_name" | "avatar">; act?: RaceAct; onDone: (line: string) => void }) {
  const ids = () => new Set(props.friends.map((f) => f.user_id));
  const waiting = () => racesWaiting(props.races, ids());
  const none = () => racesToAnswer(props.races, ids()).length + waiting().length + racesOn(props.races, ids()).length === 0;
  /** FB-087: where each avatar was last drawn. New with every visit to the tab, so opening it walks from the start. */
  const walked = new Map<string, Walk>();
  return (
    <>
      <For each={racesToAnswer(props.races, ids())}>{(r) => <RaceAsk race={r} me={props.me} them={props.person(r.user_id)} act={props.act} onDone={props.onDone} />}</For>
      <For each={racesOn(props.races, ids())}>
        {(r) => (
          <RaceCard race={r} me={props.me} them={props.person(r.user_id)} walked={walked}>
            <Show when={r.result} fallback={<LeaveRace race={r} label={copy.leaveRace} act={props.act} />}>
              <a href={`/friends/race?with=${r.user_id}`} class="btn btn-primary w-full">
                {copy.raceAgain}
              </a>
            </Show>
          </RaceCard>
        )}
      </For>
      <For each={waiting()}>
        {(r) => (
          <div class="card gap-1 bg-base-200 p-3">
            <span class="flex items-center gap-3">
              <Avatar name={props.person(r.user_id).display_name} avatar={props.person(r.user_id).avatar} />
              <span class="flex min-w-0 flex-col">
                <span class="font-bold wrap-anywhere">{copy.raceAsked(props.person(r.user_id).display_name)}</span>
                <span class="text-sm">{copy.firstTo(r.goal)}</span>
              </span>
            </span>
            <LeaveRace race={r} label={copy.takeBackRace} act={props.act} />
          </div>
        )}
      </For>
      <Show when={none()}>
        <div class="card overflow-hidden bg-base-200">
          <RaceRoad label={copy.raceEmpty} racers={[{ person: props.me, share: 0 }]} />
          <p class="p-4 text-center text-lg font-bold">{copy.raceEmpty}</p>
        </div>
      </Show>
      <a href="/friends/race" class="btn btn-secondary btn-lg w-full">
        {none() ? copy.startRace : copy.startAnother}
      </a>
    </>
  );
}
