import { onSettled } from "solid-js";
import { Portal } from "@solidjs/web";
import { DANGER_SIGNS } from "../../domain/safety/safety";
import { CheckIcon, type CheckIconId } from "./CheckIcon";
import { BODY_CHECKS, legend, quickCheck } from "./copy";
import { BackClose } from "../../app/backClose";

const Row = (p: { icon: CheckIconId; label: string; effect?: string }) => (
  <li class="flex items-center gap-3">
    <CheckIcon id={p.icon} />
    <span class="min-w-0">
      <strong class="block leading-tight">{p.label}</strong>
      {p.effect && <span class="block text-sm opacity-70">{p.effect}</span>}
    </span>
  </li>
);

/** What each quick check icon means and what it changes today. Opened by the "?" beside the title. */
export function CheckLegend(props: { onClose: () => void }) {
  let close: HTMLButtonElement | undefined;
  onSettled(() => close?.focus());
  return (
    // In a Portal: a card keeps a transform after its pop animation, which would trap this fixed modal inside it.
    <Portal>
      <div
        class="modal modal-open modal-bottom"
        role="dialog"
        aria-modal="true"
        aria-label={legend.title}
        onKeyDown={(e) => e.key === "Escape" && props.onClose()}
      >
        <BackClose onClose={() => props.onClose()} />
        <div class="modal-box flex flex-col gap-4 px-4 pb-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold">{legend.title}</h3>
            <button ref={close} type="button" class="btn btn-circle btn-ghost" aria-label="Close" onClick={() => props.onClose()}>
              ✕
            </button>
          </div>
          <section>
            <h4 class="font-bold">{quickCheck.signs}</h4>
            <p class="text-sm opacity-70">{legend.signs}</p>
            <ul class="mt-2 flex flex-col gap-2">
              {DANGER_SIGNS.map((d) => (
                <Row icon={d.id} label={d.label} />
              ))}
            </ul>
          </section>
          <section>
            <h4 class="font-bold">{quickCheck.feel}</h4>
            <ul class="mt-2 flex flex-col gap-2">
              {BODY_CHECKS.map((b) => (
                <Row icon={b.icon} label={b.label} effect={b.effect} />
              ))}
            </ul>
          </section>
        </div>
        <button type="button" class="modal-backdrop" aria-label="Close legend" onClick={() => props.onClose()} />
      </div>
    </Portal>
  );
}
