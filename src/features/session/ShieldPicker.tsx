import { Show } from "solid-js";
import type { ShieldDef } from "../../content/shields";
import { Shield } from "../shields/Shield";
import * as shieldCopy from "../shields/copy";
import type { dayRound } from "./plan";

type Props = {
  def: ShieldDef;
  painted: boolean[];
  /** The days' round, or null when the shield only shows progress (Full body, My plan). */
  round: ReturnType<typeof dayRound>;
  /** The label due today. */
  suggested: string;
  /** The session on today. */
  selected: string | undefined;
  /** Whether a session fits today's quick check. */
  fits: (id: string) => boolean;
  onPick: (id: string) => void;
};

/** FB-090: the shield on Today. With days to pick: what was trained last, what is due, and any day one tap away. */
export function ShieldPicker(props: Props) {
  const line = () => {
    const { last, justCompleted, pkg } = props.round!;
    const next = props.suggested;
    if (last === null) return `Start with ${next}, or pick another.`;
    // Only the full body split's days are muscles.
    if (justCompleted) return `${pkg.id === "upper_lower" ? "Every muscle trained!" : "Round done!"} New round: ${next} next.`;
    return `Last time: ${last}. Next up: ${next}.`;
  };
  /** The part that stands for a label now: its first unpainted one. */
  const partFor = (label: string) => {
    const open = props.def.parts.findIndex((p, i) => p.label === label && !props.painted[i]);
    return open >= 0 ? open : props.def.parts.findIndex((p) => p.label === label);
  };
  const selectedLabel = () => (props.selected ? props.def.parts.find((p) => p.ids.includes(props.selected!))?.label : undefined);
  const button = (i: number) => {
    const label = props.def.parts[i]!.label;
    return {
      label,
      done: !!props.painted[i],
      pressed: selectedLabel() === label && partFor(label) === i,
      disabled: !props.fits(props.round!.sessionOf[label]!),
    };
  };
  const name = () => shieldCopy.painted(props.def.name, props.painted.filter(Boolean).length, props.painted.length);
  return (
    <div class="my-2 flex flex-col gap-2" data-testid="muscle-picker">
      <Show when={props.round} fallback={<Shield parts={props.def.parts} painted={props.painted} emblem={undefined} width={130} label={name()} />}>
        <p class="text-sm font-bold" data-testid="muscle-line">{line()}</p>
        <Shield
          parts={props.def.parts}
          painted={props.painted}
          due={partFor(props.suggested)}
          labels
          width={210}
          label={name()}
          button={button}
          onPick={(i) => props.onPick(props.round!.sessionOf[props.def.parts[i]!.label]!)}
        />
      </Show>
    </div>
  );
}
