import { createSignal, For, onSettled, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import { findPackage, fullBody, packages, photosFor, type FocusSession } from "../../content";
import { update } from "../../data/repo";
import type { Profile } from "../../data/types";
import { BackClose } from "../../app/backClose";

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
  const saved = () => findPackage(props.profile.workout_package)?.id ?? null;
  return (
    <>
      <button type="button" class="btn shrink-0" onClick={() => setOpen(true)}>
        Packages
      </button>
      <Show when={open()}>
        <PackageSheet
          saved={saved()}
          today={props.today}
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
    </>
  );
}

const card = (on: boolean) => `card bg-base-200 overflow-hidden text-left disabled:opacity-40 ${on ? "outline-primary outline-4" : ""}`;
const pressed = (on: boolean) => (on ? "true" : "false");

function PackageSheet(props: Choices & { saved: string | null; onPackage: (id: string | null) => void; onDay: (id: string) => void; onClose: () => void }) {
  let close: HTMLButtonElement | undefined;
  onSettled(() => close?.focus());
  const plans = [fullBody, ...packages.filter((p) => !p.mergedInto && !p.levelOf)];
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
          <div class="grid grid-cols-2 gap-3">
            <For each={plans}>
              {(c) => {
                const pro = harder(c.id);
                const badge = () => <span class={`badge badge-sm ${mine(c.id) ? "badge-primary" : ""}`}>{mine(c.id) ? "Yours" : `${c.days} days a week`}</span>;
                const face = () => (
                  <>
                    <img src={photosFor(c.photo)!.start} alt="" class="h-24 w-full object-cover" decoding="async" />
                    <span class="flex flex-1 flex-col items-start gap-1 p-3">
                      <span class="font-bold leading-tight">{c.name}</span>
                      <span class="flex-1 text-xs opacity-70">{c.why}</span>
                      {badge()}
                    </span>
                  </>
                );
                const [asking, setAsking] = createSignal(false);
                // A package with levels asks for one inside its own card, once it is tapped.
                return (
                  <Show
                    when={pro && asking()}
                    fallback={
                      <button
                        type="button"
                        class={card(onPlan(c.id))}
                        aria-label={c.name}
                        aria-pressed={pressed(onPlan(c.id))}
                        onClick={() => (pro ? setAsking(true) : props.onPackage(c.id))}
                      >
                        {face()}
                      </button>
                    }
                  >
                    <div class={card(onPlan(c.id))} role="group" aria-label={`${c.name} level`}>
                      <img src={photosFor(c.photo)!.start} alt="" class="h-24 w-full object-cover" decoding="async" />
                      <div class="flex flex-1 flex-col justify-center gap-2 p-3">
                        <span class="font-bold leading-tight">{c.name}</span>
                        <For each={[[c.id!, "Newcomer"], [pro!.id, "Experienced"]] as const}>
                          {([id, label]) => (
                            <button type="button" class={`btn ${props.saved === id ? "btn-primary" : ""}`} aria-pressed={pressed(props.saved === id)} onClick={() => props.onPackage(id)}>
                              {label}
                            </button>
                          )}
                        </For>
                      </div>
                    </div>
                  </Show>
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
    </Portal>
  );
}
