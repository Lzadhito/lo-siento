import { createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Avatar } from "../../app/Avatar";
import { sideQuests } from "../../content";
import { CROWNS, crownOf } from "../../content/crowns";
import { levelBase, roadOf, strengthOf } from "../../domain/progression/strengthLevel";
import { ISTIQAMAH_URL } from "../istiqamah/links";
import * as friends from "../friends/copy";
import { FeedCard, Hills } from "../friends/FeedCard";
import { RaceRoad } from "../friends/RaceRoad";
import { FarCastle } from "../onboarding/Journey";
import { Road } from "../progress/StrengthLevels";
import { ActivityIcon } from "../session/ActivityIcon";
import * as copy from "./copy";

type Made = { display_name: string; avatar: string };
const [sam, maya, dina, ayu, rio] = [["Sam", "bear"], ["Maya", "cat"], ["Dina", "bunny"], ["Ayu", "koala"], ["Rio", "panda"]].map(([display_name, avatar]) => ({ display_name, avatar }) as Made) as [Made, Made, Made, Made, Made];
const me: Made = { display_name: friends.you, avatar: "fox" };

/** Made-up friends in the app's own feed cards and words, so the page changes when the feed does. */
const FEED = [
  { look: "workout", people: [sam], title: friends.finished("Sam", "a workout"), sub: "18 sets · 2 h ago" },
  { look: "level", people: [maya], title: friends.levelUp("Maya", "legs reached level 4"), sub: "Yesterday" },
  { look: "together", people: [me, dina], title: friends.trainedTogether("Dina"), sub: `${friends.togetherSub} · 2 days ago` },
  { look: "workout", people: [ayu], title: friends.finished("Ayu", "a walk"), sub: "2 days ago" },
] as const;
const GOAL = 5;
const RACERS = [{ person: me, done: 3 }, { person: maya, done: 2 }];

const TILES = ["workout", "padel", "running", "walk", "badminton", "swimming", "football", "yoga"];

/** A sample leg press on the real level road: the numbers come from the app's own rules. */
const legs = () => {
  const base = levelBase(40, "machine")!;
  const set = { kg: 55, reps: 10 };
  return roadOf(strengthOf([[set, set]], base)!, base, "machine").slice(0, 4);
};

/** The front door for people who don't know the app yet: levels and friends, drawn with the app's own art. */
export function LandingScreen() {
  const tiles = TILES.map((id) => sideQuests.find((q) => q.id === id)).filter((q) => q !== undefined);
  return (
    <section class="journey landing" aria-label={copy.title}>
      <FarCastle state="here" me={{ name: undefined, avatar: "fox" }}>
        <h1>{copy.title}</h1>
        <p class="landing-pitch">{copy.pitch}</p>
      </FarCastle>
      <div class="landing-meadow relative px-4 pt-10 pb-8">
        {/* The castle's road goes on until it reaches the button. */}
        <svg viewBox="0 400 390 56" class="absolute inset-x-0 -top-px w-full" aria-hidden="true" fill="none">
          <path d="M128 336C128 388 195 372 195 430V456" class="road-line" stroke-width="46" />
          <path d="M128 336C128 388 195 372 195 430V456" class="road-way" stroke-width="38" />
        </svg>
        <Enter />
      </div>

      <Block ground="landing-forest" title={copy.quests.title} line={copy.quests.line}>
        <ul class="grid grid-cols-4 gap-2">
          <For each={tiles}>
            {(q) => (
              <li class="landing-tile text-base-content">
                <ActivityIcon id={q.id} />
                <span class="text-xs font-extrabold">{q.name}</span>
              </li>
            )}
          </For>
        </ul>
      </Block>

      <Block ground="landing-peach" title={copy.levels.title} line={copy.levels.line}>
        <div class="landing-card px-3 pt-5 pb-4">
          <h3 class="text-center text-xl">Leg press</h3>
          <Road stops={legs()} />
        </div>
        <ul class="grid grid-cols-3 gap-2">
          <For each={copy.levels.groups}>
            {([name, level]) => (
              <li class="landing-tile text-base-content">
                <span class="level-badge size-10 text-xl">{level}</span>
                <span class="text-sm font-extrabold">{name}</span>
              </li>
            )}
          </For>
        </ul>
        <p class="text-center text-lg font-extrabold">{copy.levels.keep}</p>
      </Block>

      <Block ground="landing-sky" title={copy.feed.title} line={copy.feed.line}>
        <ul class="flex flex-col gap-3">
          <For each={FEED}>{(item) => <li><FriendCard {...item} /></li>}</For>
        </ul>
        <p class="text-center text-lg font-extrabold">{copy.privacy}</p>
      </Block>

      <Poke />

      <Block ground="landing-meadow" title={copy.invite.title} line={copy.invite.line}>
        <div class="landing-card flex items-center gap-3 p-4">
          <span class="flex shrink-0 -space-x-3">
            <Avatar name={me.display_name} avatar={me.avatar} />
            <Avatar name={dina.display_name} avatar={dina.avatar} />
          </span>
          <div class="min-w-0 flex-1">
            <h3 class="text-lg leading-tight">{copy.invite.card}</h3>
            <p>{copy.invite.when}</p>
          </div>
          <span class="landing-yes">{copy.invite.answer}</span>
        </div>
      </Block>

      <Block ground="landing-forest" title={copy.race.title} line={copy.race.line}>
        <div class="landing-card">
          <RaceRoad label={friends.roadLabel(maya.display_name)} racers={RACERS.map((r) => ({ person: r.person, share: r.done / GOAL }))} />
          <div class="flex flex-col gap-3 p-4">
            <h3 class="text-xl">{copy.race.card}</h3>
            <For each={RACERS}>
              {(r) => (
                <div class="flex items-center gap-3">
                  <Avatar name={undefined} avatar={r.person.avatar} />
                  <div class="flex-1">
                    <p class="flex justify-between font-extrabold">
                      <span>{r.person.display_name}</span>
                      <span>{friends.countOf(r.done, GOAL)}</span>
                    </p>
                    <progress class="progress progress-primary block w-full" value={r.done} max={GOAL} aria-label={r.person.display_name} />
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>
      </Block>

      <div class="journey-hall flex flex-col gap-6 px-4 py-10 text-white">
        <Words title={copy.crowns.title} line={copy.crowns.line} />
        <div class="grid grid-cols-3 gap-x-4 gap-y-5" aria-hidden="true">
          <For each={CROWNS}>{(_, i) => <img src={crownOf(i() + 1)!.src} alt="" class="mx-auto w-20" />}</For>
        </div>
        <Enter />
      </div>

      <footer class="landing-footer">
        <h2 class="text-lg">{copy.install.title}</h2>
        <p>{copy.install.android}</p>
        <p>{copy.install.iphone}</p>
        <p class="mt-4 text-sm opacity-80">{copy.safety}</p>
        <div class="landing-mark">
          <p class="text-sm">{copy.footer.by}</p>
          <p class="landing-name">
            {copy.footer.mark}
            <sup>™</sup>
          </p>
          <p class="text-sm">
            {copy.footer.more}: <a class="link" href={ISTIQAMAH_URL}>Istiqamah</a> · <a class="link" href="https://nafahat.lzadhito.com">Nafahat</a>
          </p>
          <p class="text-sm opacity-80">{copy.footer.rights(new Date().getFullYear())}</p>
        </div>
      </footer>
    </section>
  );
}

function Enter() {
  return (
    <div class="relative flex flex-col items-center gap-2">
      <a href="/setup" class="btn btn-primary btn-lg w-full">
        {copy.start}
      </a>
      <p class="font-bold">{copy.free}</p>
      <a href="/login" class="link py-2 font-bold">
        {copy.signIn}
      </a>
    </div>
  );
}

function Words(props: { title: string; line: string }) {
  return (
    <div class="text-center">
      <h2 class="text-3xl text-balance">{props.title}</h2>
      <p class="mt-1 text-lg text-balance">{props.line}</p>
    </div>
  );
}

function Block(props: { ground: string; title: string; line: string; children: JSX.Element }) {
  return (
    <div class={`${props.ground} flex flex-col gap-5 px-4 py-10`}>
      <Words title={props.title} line={props.line} />
      {props.children}
    </div>
  );
}

/** Try it here. Nothing is sent to anyone. */
function Try(props: { class?: string; label?: string; before: string; after: string; onDone?: () => void }) {
  const [done, setDone] = createSignal(false);
  return (
    <button
      type="button"
      class={`btn ${done() ? "btn-success" : (props.class ?? "btn-secondary")}`}
      aria-label={props.label}
      aria-pressed={done() ? "true" : "false"}
      onClick={() => {
        setDone(!done());
        if (done()) props.onDone?.();
      }}
    >
      {done() ? props.after : props.before}
    </button>
  );
}

function FriendCard(props: (typeof FEED)[number]) {
  return (
    <FeedCard look={props.look} people={[...props.people]} title={props.title} sub={props.sub}>
      <Try before={`✋ ${friends.highFive}`} after={`✋ ${friends.sent}`} label={`${friends.highFive}: ${props.title}`} />
    </FeedCard>
  );
}

function Poke() {
  const [poked, setPoked] = createSignal(false);
  const panda = () => <Avatar name={rio.display_name} avatar={rio.avatar} size="large" />;
  return (
    <Block ground="landing-night" title={copy.poke.title} line={copy.poke.line}>
      <div class="landing-card text-center">
        <Hills wide look="quiet" class="h-40 border-b-3 border-(--ink)">
          <Show when={poked()} fallback={panda()}>
            <span class="poke-hand text-6xl">👉</span>
            <span class="journey-hop">{panda()}</span>
          </Show>
        </Hills>
        <div class="flex flex-col gap-3 p-4">
          <h3 class="text-xl leading-tight">{friends.quiet(rio.display_name, 5)}</h3>
          <Try class="btn-primary btn-lg" before={`👉 ${friends.pokeFriend(rio.display_name)}`} after={`👉 ${friends.poked}`} onDone={() => setPoked(true)} />
        </div>
      </div>
    </Block>
  );
}
