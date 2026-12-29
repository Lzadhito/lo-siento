import { For } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Avatar } from "../../app/Avatar";
import { sideQuests } from "../../content";
import { AVATARS } from "../../content/avatars";
import { CROWNS, crownOf } from "../../content/crowns";
import type { Profile } from "../../data/types";
import { ISTIQAMAH_URL } from "../istiqamah/links";
import { FarCastle } from "../onboarding/Journey";
import { Road } from "../quest/Road";
import { ActivityIcon } from "../session/ActivityIcon";
import * as copy from "./copy";

/** Only for the drawings: the road and the castle need someone standing on them. */
const guide = { display_name: undefined, avatar: "fox" } as unknown as Profile;
const TILES = ["workout", "padel", "running", "walk", "badminton", "swimming", "football", "yoga"];

/** The front door for people who don't know the app yet: the road to the castle, drawn with the app's own art. */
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
              <li class="landing-tile">
                <ActivityIcon id={q.id} />
                <span class="text-xs font-extrabold">{q.name}</span>
              </li>
            )}
          </For>
        </ul>
      </Block>

      <Block ground="landing-peach" title={copy.session.title} line={copy.session.line}>
        <img src="/media/landing/session.webp" alt={copy.session.alt} width="696" height="1214" class="landing-shot" />
      </Block>

      <div class="landing-sky pt-8">
        <Words title={copy.road.title} line={copy.road.line} />
        <Road profile={guide} steps={7} at={7} wide />
      </div>

      <Block ground="landing-meadow" title={copy.food.title} line={copy.food.line}>
        <img src="/media/landing/food.webp" alt={copy.food.alt} width="760" height="694" class="landing-shot" />
      </Block>

      <Block ground="landing-forest" title={copy.friends.title} line={copy.friends.line}>
        <div class="flex justify-center -space-x-3">
          <For each={["bear", "cat", "fox", "panda", "frog"].filter((id) => AVATARS.some((a) => a.id === id))}>{(id) => <Avatar name={undefined} avatar={id} size="medium" />}</For>
        </div>
      </Block>

      <div class="journey-hall text-white">
        <div class="flex flex-col gap-6 px-4 pt-10 pb-10">
          <Words title={copy.crowns.title} line={copy.crowns.line} />
          <div class="grid grid-cols-3 gap-x-4 gap-y-5" aria-hidden="true">
            <For each={CROWNS}>{(_, i) => <img src={crownOf(i() + 1)!.src} alt="" class="mx-auto w-20" />}</For>
          </div>
          <Enter />
        </div>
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
    <div class="px-4 text-center">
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
