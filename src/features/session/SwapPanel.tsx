import { createSignal, For, Show } from "solid-js";
import type { Profile } from "../../data/types";
import type { Exercise } from "../../content";
import { offerPermanent, type SwapReason } from "../../domain/replacement/replacement";
import { machineRow, type Training } from "./history";
import type { PlanItem } from "./plan";
import { markMissing, offersFor, otherMachines, swapForGood, swapToday } from "./swap";
import { swapCopy } from "../safety/copy";

type Props = {
  profile: Profile;
  sessionId: string;
  item: PlanItem;
  training: Training;
  kneeMode: boolean;
  /** Start straight at a reason (e.g. after "Can't find it"). */
  initialReason?: SwapReason;
  canMoveLater: boolean;
  onMoveLater: () => void;
  onClose: () => void;
};

const REASONS: { id: SwapReason; label: string }[] = [
  { id: "not_found", label: "Can't find the machine" },
  { id: "busy", label: "Someone's using it" },
  { id: "pain", label: "It hurts" },
  { id: "bored", label: "Want something different" },
];

/** F08: pick a reason, then a replacement. Back-friendly options only (content rule). */
export function SwapPanel(props: Props) {
  const [reason, setReason] = createSignal<SwapReason | null>(props.initialReason ?? null);
  const [different, setDifferent] = createSignal(false);
  const [forGood, setForGood] = createSignal<string | null>(null);
  const machineId = () => props.item.exercise.machine_id;
  const offers = () => offersFor(props.training, props.item.slot, props.item.exercise.id, props.kneeMode);

  async function choose(to: Exercise) {
    const r = reason() ?? "bored";
    await swapToday(props.profile, props.sessionId, props.item.slot, to.id, r);
    // Not found twice in a row: offer to swap for good (RULES.md).
    const m = machineId() ? machineRow(props.training, machineId()!) : undefined;
    if (r === "not_found" && m && offerPermanent(m)) setForGood(to.id);
    else props.onClose();
  }

  async function pickReason(r: SwapReason) {
    setReason(r);
    if (r === "not_found" && machineId() && props.initialReason !== "not_found") await markMissing(props.training, machineId()!);
  }

  return (
    <div class="card bg-base-200 flex flex-col gap-3 p-4" role="region" aria-label="Swap">
      <Show
        when={!forGood()}
        fallback={
          <>
            <p>{swapCopy.permanentOffer}</p>
            <button
              type="button"
              class="btn btn-primary btn-lg"
              onClick={async () => {
                await swapForGood(props.training, props.profile, props.sessionId, props.item.slot, forGood()!, machineId()!);
                props.onClose();
              }}
            >
              Swap for good
            </button>
            <button type="button" class="btn btn-ghost" onClick={props.onClose}>
              Just today
            </button>
          </>
        }
      >
        <div class="flex items-center justify-between">
          <h3 class="font-bold">Swap {props.item.exercise.name}</h3>
          <button type="button" class="btn btn-ghost btn-sm" onClick={props.onClose}>
            Close
          </button>
        </div>
        <Show
          when={reason()}
          fallback={
            <div class="flex flex-col gap-2" role="group" aria-label="Why swap?">
              <For each={REASONS}>
                {(r) => (
                  <button type="button" class="btn btn-outline btn-lg" onClick={() => void pickReason(r.id)}>
                    {r.label}
                  </button>
                )}
              </For>
            </div>
          }
        >
          <Show when={reason() === "pain"}>
            <p class="text-sm">{swapCopy.painNote}</p>
          </Show>
          <Show when={reason() === "busy" && props.canMoveLater}>
            <button
              type="button"
              class="btn btn-outline btn-lg"
              onClick={() => {
                props.onMoveLater();
                props.onClose();
              }}
            >
              Do another exercise first
            </button>
            <p class="text-sm opacity-70">Or use something else today:</p>
          </Show>
          <ul class="flex flex-col gap-2" aria-label="Options">
            <For each={offers()} fallback={<li class="text-sm">{swapCopy.noOffers}</li>}>
              {(e) => (
                <li>
                  <button type="button" class="btn btn-lg h-auto w-full flex-col items-start py-2 text-left" aria-label={`Use ${e.name}`} onClick={() => void choose(e)}>
                    <span>{e.name}</span>
                    <span class="text-xs font-normal opacity-70">{e.why}</span>
                  </button>
                </li>
              )}
            </For>
          </ul>
          <Show when={reason() === "not_found" && machineId()}>
            <button type="button" class="btn btn-ghost" onClick={() => setDifferent(!different())}>
              I see a different machine
            </button>
            <Show when={different()}>
              <ul class="flex flex-col gap-2" aria-label="Other machines">
                <For each={otherMachines(props.training, props.item.slot, machineId())} fallback={<li class="text-sm">{swapCopy.noMachines}</li>}>
                  {(o) => (
                    <li>
                      <button type="button" class="btn btn-outline w-full" aria-label={`Use the ${o.machine.name_id}`} onClick={() => void choose(o.exercise)}>
                        {o.machine.name_id}: {o.exercise.name}
                      </button>
                    </li>
                  )}
                </For>
              </ul>
            </Show>
          </Show>
        </Show>
      </Show>
    </div>
  );
}

/** F03: start and end slots, swipeable. Real photos and GIFs arrive in CP09. */
export function Gallery(props: { name: string }) {
  const slots = ["Start position", "End position"];
  return (
    <div class="carousel carousel-center w-full gap-2" role="region" aria-label={`${props.name} gallery`}>
      <For each={slots}>
        {(label) => (
          <div class="carousel-item flex h-40 w-4/5 items-center justify-center rounded-box bg-base-200 text-sm opacity-70" role="img" aria-label={label}>
            {label}: photo coming soon
          </div>
        )}
      </For>
    </div>
  );
}
