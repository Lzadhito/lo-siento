import { createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Avatar } from "../../app/Avatar";
import { sideQuests } from "../../content";
import { CROWNS, crownOf } from "../../content/crowns";
import { levelBase, roadOf, strengthOf } from "../../domain/progression/strengthLevel";
import { ISTIQAMAH_URL } from "../istiqamah/links";
import { FarCastle } from "../onboarding/Journey";
import { Road } from "../progress/StrengthLevels";
import { Castle } from "../quest/Scenery";
import { ActivityIcon } from "../session/ActivityIcon";
import * as copy from "./copy";

const TILES = ["workout", "padel", "running", "walk"];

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

      <Block ground="landing-peach" title={copy.levels.title} line={copy.levels.line}>
        <div class="landing-card px-3 pt-5 pb-4">
          <h3 class="text-center text-xl">Leg press</h3>
          <Road stops={legs()} />
        </div>
        <ul class="grid grid-cols-3 gap-2">
          <For each={copy.levels.groups}>
            {([name, level]) => (
              <li class="landing-tile">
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
          <For each={copy.feed.items}>{(item) => <FeedCard {...item} />}</For>
        </ul>
        <p class="text-center text-lg font-extrabold">{copy.privacy}</p>
      </Block>

      <Poke />

      <Block ground="landing-meadow" title={copy.invite.title} line={copy.invite.line}>
        <div class="landing-card flex items-center gap-3 p-4">
          <Pair who={["fox", "bunny"]} />
          <div class="min-w-0 flex-1">
            <h3 class="text-lg leading-tight">{copy.invite.card}</h3>
            <p>{copy.invite.when}</p>
          </div>
          <span class="landing-yes">{copy.invite.answer}</span>
        </div>
      </Block>

      <Block ground="landing-forest" title={copy.race.title} line={copy.race.line}>
        <div class="landing-card">
          <RaceRoad />
          <div class="flex flex-col gap-3 p-4">
            <h3 class="text-xl">{copy.race.card}</h3>
            <For each={copy.race.runners}>
              {(r) => (
                <div class="flex items-center gap-3">
                  <Avatar name={undefined} avatar={r.avatar} />
                  <div class="flex-1">
                    <p class="flex justify-between font-extrabold">
                      <span>{r.name}</span>
                      <span>
                        {r.done} of {copy.race.goal}
                      </span>
                    </p>
                    <progress class="progress progress-primary block w-full" value={r.done} max={copy.race.goal} aria-label={r.name} />
                  </div>
                </div>
              )}
            </For>
          </div>
        </div>
      </Block>

      <Block ground="landing-peach" title={copy.quests.title} line={copy.quests.line}>
        <ul class="grid grid-cols-4 gap-2">
          <For each={tiles}>
            {(q) => (
              <li class="landing-tile">
                <ActivityIcon id={q.id} />
                <span class="text-xs font-extrabold">{q.name}</span>
              </li>
            )}
          </For>
        </ul>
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

function Pair(props: { who: readonly string[] }) {
  return (
    <div class="flex shrink-0 -space-x-3">
      <For each={props.who}>{(id) => <Avatar name={undefined} avatar={id} size={props.who.length > 1 ? "normal" : "medium"} />}</For>
    </div>
  );
}

function FeedCard(props: (typeof copy.feed.items)[number]) {
  const [sent, setSent] = createSignal(false);
  return (
    <li class="landing-card flex min-h-28">
      <div class={`landing-scene landing-scene-${props.sky}`}>
        <Pair who={props.who} />
      </div>
      <div class="flex min-w-0 flex-1 flex-col justify-between gap-2 p-3">
        <div>
          <h3 class="text-lg leading-tight">{props.title}</h3>
          <p class="text-sm">{props.line}</p>
        </div>
        <button type="button" class={`btn self-end ${sent() ? "btn-success" : "btn-secondary"}`} aria-pressed={sent() ? "true" : "false"} aria-label={`High five: ${props.title}`} onClick={() => setSent(!sent())}>
          {sent() ? copy.feed.sent : copy.feed.highFive}
        </button>
      </div>
    </li>
  );
}

/** Try it here: the panda hops. Nothing is sent to anyone. */
function Poke() {
  const [poked, setPoked] = createSignal(false);
  const panda = () => <Avatar name={undefined} avatar="panda" size="large" />;
  return (
    <Block ground="landing-night" title={copy.poke.title} line={copy.poke.line}>
      <div class="landing-card flex flex-col items-center gap-3 p-5 text-center">
        <Show when={poked()} fallback={panda()}>
          <span class="journey-hop">{panda()}</span>
        </Show>
        <h3 class="text-xl">{copy.poke.card}</h3>
        <button type="button" class={`btn btn-lg w-full ${poked() ? "btn-success" : "btn-secondary"}`} aria-pressed={poked() ? "true" : "false"} onClick={() => setPoked(!poked())}>
          {poked() ? copy.poke.done : copy.poke.button}
        </button>
      </div>
    </Block>
  );
}

const RACE = "M-10 222H280Q330 222 318 180Q310 158 250 158H120Q60 156 62 128Q66 104 130 104H262";

function RaceRoad() {
  return (
    <div class="landing-race" role="img" aria-label={copy.race.alt}>
      <svg viewBox="0 0 352 250" class="block w-full" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <rect width="352" height="250" class="road-sky" />
        <path d="M30 60h54a13 13 0 00-6-25 20 20 0 00-37 2 13 13 0 00-11 23z" fill="#fff" />
        <path d="M0 120Q90 80 190 110T352 95V250H0Z" class="road-hill-2" />
        <path d="M0 190Q120 160 230 186T352 176V250H0Z" class="road-hill-3" />
        <path d={RACE} class="road-line" stroke-width="34" />
        <path d={RACE} class="road-way" stroke-width="28" />
        <Castle at={[252, 50]} />
      </svg>
      <span class="absolute top-[47%] left-[27%]">
        <Avatar name={undefined} avatar="fox" size="medium" />
      </span>
      <span class="absolute top-[48%] left-[64%]">
        <Avatar name={undefined} avatar="cat" size="medium" />
      </span>
    </div>
  );
}
