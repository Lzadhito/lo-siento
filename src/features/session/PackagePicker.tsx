import { createSignal, For, onSettled, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import { customPackage, findPackage, fullBody, guideline, packages, photosFor, type FocusSession } from "../../content";
import { customDays } from "../../content/custom";
import { update } from "../../data/repo";
import type { Profile } from "../../data/types";
import { BackClose } from "../../app/backClose";
import { CustomPlanEditor } from "./CustomPlanEditor";

type Choices = {
  /** The single day on today, or null when today follows the package. */
  today: string | null;
  /** The single days on this person's list. */
  days: FocusSession[];
  /** Whether a single day fits today's quick check; one that doesn't is switched off. */
  fits: (id: string) => boolean;
};

/**
 * FB-063, FB-072: everything Today can be, behind one button. A package is saved and followed from then on;
 * a day under "Just today" (FB-024) is for this session only. `onPick` gets the day, or null for the package's own.
 */
export function PackagePicker(props: Choices & { profile: Profile; onPick: (day: string | null) => void }) {
  const [open, setOpen] = createSignal(false);
  const [editing, setEditing] = createSignal(false);
  const saved = () => findPackage(props.profile.workout_package)?.id ?? null;
  const days = () => customDays(props.profile);
  return (
    <>
      <button type="button" class="btn shrink-0" onClick={() => setOpen(true)}>
        Packages
      </button>
      <Show when={open()}>
        <PackageSheet
          saved={saved()}
          today={props.today}
          customDays={days().length}
          onEditCustom={() => {
            setOpen(false);
            setEditing(true);
          }}
          days={props.days}
          fits={props.fits}
          onPackage={(id) => {
            setOpen(false);
            // Null, not left out, so going back to Full body also reaches the server.
            if (id !== saved()) void update("profiles", props.profile.id, { workout_package: id });
            props.onPick(null);
          }}
          onDay={(id) => {
            setOpen(false);
            props.onPick(id);
          }}
          onClose={() => setOpen(false)}
        />
      </Show>
      <Show when={editing()}>
        <CustomPlanEditor
          days={days()}
          pregnant={props.profile.is_pregnant_or_breastfeeding === true}
          onSave={(next) => {
            setEditing(false);
            void update("profiles", props.profile.id, { custom_plan: { days: next }, workout_package: customPackage.id });
            props.onPick(null);
          }}
          onClose={() => setEditing(false)}
        />
      </Show>
    </>
  );
}

const wayName = { quick: "Quick", split: "Split" };

/** What Quick and Split follow. Plain text from src/content, so it opens with no signal; only the link needs one. */
function GuidelineCard(props: { onClose: () => void }) {
  let close: HTMLButtonElement | undefined;
  onSettled(() => close?.focus());
  return (
    <div class="modal modal-open modal-bottom" role="dialog" aria-modal="true" aria-label={guideline.title} onKeyDown={(e) => e.key === "Escape" && props.onClose()}>
      <BackClose onClose={() => props.onClose()} />
      <div class="modal-box flex flex-col gap-3">
        <h3 class="text-lg font-bold">{guideline.title}</h3>
        <p>
          <b>Quick:</b> {guideline.quick}
        </p>
        <p>
          <b>Split:</b> {guideline.split}
        </p>
        <p class="text-sm opacity-70">{guideline.about}</p>
        <a class="link min-h-11 content-center" href={guideline.url} target="_blank" rel="noreferrer">
          Read the paper
        </a>
        <button ref={close} type="button" class="btn btn-primary btn-lg" onClick={() => props.onClose()}>
          Got it
        </button>
      </div>
      <button type="button" class="modal-backdrop" aria-label="Close guidelines" onClick={() => props.onClose()} />
    </div>
  );
}

const card = (on: boolean) => `card bg-base-200 overflow-hidden text-left disabled:opacity-40 ${on ? "outline-primary outline-4" : ""}`;
const pressed = (on: boolean) => (on ? "true" : "false");

/** A package with two levels: a wide card, with one button for each (owner, 2 Jan 2027). */
function LevelCard(props: { plan: { id: string | null; name: string; days: string; photo: string }; harder: string; saved: string | null; on: boolean; onPackage: (id: string | null) => void }) {
  return (
    <div class={`${card(props.on)} card-side col-span-2`} role="group" aria-label={props.plan.name}>
      <img src={photosFor(props.plan.photo)!.start} alt="" class="w-20 shrink-0 object-cover" decoding="async" />
      <div class="flex flex-1 flex-col gap-2 p-3">
        <span class="font-bold leading-tight">{props.plan.name}</span>
        <div class="grid grid-cols-2 gap-2">
          <For each={[[props.plan.id!, "Newcomer"], [props.harder, "Experienced"]] as const}>
            {([id, label]) => (
              <button
                type="button"
                class={`btn h-auto flex-col gap-0 px-1 py-2 ${props.saved === id ? "btn-primary" : ""}`}
                aria-label={label}
                aria-pressed={pressed(props.saved === id)}
                onClick={() => props.onPackage(id)}
              >
                <span>{label}</span>
                <span class="text-xs font-normal">{props.plan.days} days/week</span>
              </button>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}

function PackageSheet(props: Choices & { saved: string | null; /** Days built in My plan. */ customDays: number; onEditCustom: () => void; onPackage: (id: string | null) => void; onDay: (id: string) => void; onClose: () => void }) {
  let close: HTMLButtonElement | undefined;
  onSettled(() => close?.focus());
  const offered = packages.filter((p) => !p.mergedInto && !p.levelOf);
  /** One card for a family, with its Quick and Split ways; the other packages have their own card. */
  const families = (["full_body", "functional"] as const).map((family) => {
    const ways = [fullBody, ...offered].filter((p) => p.family === family);
    const first = ways.find((p) => p.way === "quick")!;
    return { name: first.name, photo: first.photo, ways };
  });
  const plans = offered.filter((p) => !p.family);
  const [source, setSource] = createSignal(false);
  /** The harder level of a package, when it has one. */
  const harder = (id: string | null) => packages.find((p) => p.levelOf === id && id !== null);
  const mine = (id: string | null) => props.saved === id || (props.saved !== null && harder(id)?.id === props.saved);
  const onPlan = (id: string | null) => props.today === null && mine(id);
  return (
    <Portal>
      <div class="modal modal-open modal-bottom" role="dialog" aria-modal="true" aria-label="Pick a package" onKeyDown={(e) => e.key === "Escape" && props.onClose()}>
        <BackClose onClose={() => props.onClose()} />
        <div class="modal-box flex flex-col gap-3 px-4 pb-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold">Pick a package</h3>
            <button ref={close} type="button" class="btn btn-circle btn-ghost" aria-label="Close" onClick={() => props.onClose()}>
              ✕
            </button>
          </div>
          <button type="button" class="btn btn-sm h-11 shrink-0 self-start" onClick={() => setSource(true)}>
            {guideline.title}
          </button>
          <For each={families}>
            {(f) => (
              <div role="group" aria-label={f.name} class={`card card-side shrink-0 bg-base-200 overflow-hidden ${f.ways.some((w) => onPlan(w.id)) ? "outline-primary outline-4" : ""}`}>
                <img src={photosFor(f.photo)!.start} alt="" class="w-20 shrink-0 object-cover" decoding="async" />
                <div class="flex min-w-0 flex-1 flex-col gap-2 p-3">
                  <span class="font-bold leading-tight">{f.name}</span>
                  <div class="grid grid-cols-2 gap-2">
                    <For each={f.ways}>
                      {(w) => (
                        <button
                          type="button"
                          class={`btn h-auto min-h-14 flex-col gap-0 px-1 py-1 whitespace-nowrap ${props.saved === w.id ? "btn-primary" : ""}`}
                          aria-label={`${f.name}, ${wayName[w.way!]}, ${w.days} days a week`}
                          aria-pressed={pressed(onPlan(w.id))}
                          onClick={() => props.onPackage(w.id)}
                        >
                          <span>{wayName[w.way!]}</span>
                          <span class="text-xs">{w.days} days/week</span>
                        </button>
                      )}
                    </For>
                  </div>
                </div>
              </div>
            )}
          </For>
          <div class="grid shrink-0 grid-cols-2 gap-3">
            {/* FB-104: the person's own plan. Without one yet, the card opens the builder. */}
            <div class="flex flex-col gap-1">
              <button
                type="button"
                class={`${card(onPlan(customPackage.id) && props.customDays > 0)} flex-1`}
                aria-label={customPackage.name}
                aria-pressed={pressed(onPlan(customPackage.id) && props.customDays > 0)}
                onClick={() => (props.customDays > 0 ? props.onPackage(customPackage.id) : props.onEditCustom())}
              >
                <span class="flex h-24 w-full items-center justify-center bg-base-300 text-4xl" aria-hidden="true">
                  ＋
                </span>
                <span class="flex flex-1 flex-col items-start gap-1 p-3">
                  <span class="font-bold leading-tight">{customPackage.name}</span>
                  <span class="flex-1 text-xs opacity-70">{props.customDays > 0 ? customPackage.why : "Pick your own moves"}</span>
                  <Show when={props.customDays > 0}>
                    <span class={`badge badge-sm ${props.saved === customPackage.id ? "badge-primary" : ""}`}>
                      {props.saved === customPackage.id ? "Yours" : `${props.customDays} ${props.customDays === 1 ? "day" : "days"}`}
                    </span>
                  </Show>
                </span>
              </button>
              <Show when={props.customDays > 0}>
                <button type="button" class="btn" onClick={() => props.onEditCustom()}>
                  Edit my plan
                </button>
              </Show>
            </div>
            <For each={plans}>
              {(c) => {
                const pro = harder(c.id);
                if (pro) return <LevelCard plan={c} harder={pro.id} saved={props.saved} on={onPlan(c.id)} onPackage={props.onPackage} />;
                return (
                  <button type="button" class={card(onPlan(c.id))} aria-label={c.name} aria-pressed={pressed(onPlan(c.id))} onClick={() => props.onPackage(c.id)}>
                    <img src={photosFor(c.photo)!.start} alt="" class="h-24 w-full object-cover" decoding="async" />
                    <span class="flex flex-1 flex-col items-start gap-1 p-3">
                      <span class="font-bold leading-tight">{c.name}</span>
                      <span class="flex-1 text-xs opacity-70">{c.why}</span>
                      <span class={`badge badge-sm ${props.saved === c.id ? "badge-primary" : ""}`}>{props.saved === c.id ? "Yours" : `${c.days} days a week`}</span>
                    </span>
                  </button>
                );
              }}
            </For>
          </div>
          <h4 id="just-today" class="mt-2 font-bold">
            Just today
          </h4>
          <div role="group" aria-labelledby="just-today" class="grid grid-cols-3 gap-3">
            <For each={props.days}>
              {(d) => (
                <button
                  type="button"
                  class={card(props.today === d.id)}
                  aria-label={d.name}
                  aria-pressed={pressed(props.today === d.id)}
                  disabled={!props.fits(d.id)}
                  onClick={() => props.onDay(d.id)}
                >
                  <img src={photosFor(d.photo)!.start} alt="" class="h-16 w-full object-cover" decoding="async" />
                  <span class="flex min-h-11 flex-1 items-center justify-center p-1 text-center text-xs font-bold leading-tight">{d.name}</span>
                </button>
              )}
            </For>
          </div>
        </div>
        <button type="button" class="modal-backdrop" aria-label="Close packages" onClick={() => props.onClose()} />
      </div>
      <Show when={source()}>
        <GuidelineCard onClose={() => setSource(false)} />
      </Show>
    </Portal>
  );
}
