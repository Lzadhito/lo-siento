import { createMemo, createSignal, For, Show } from "solid-js";
import { axisTicks } from "../../domain/progression/weightHistory";
import { dayLabel } from "./lifts";

const W = 320;
const H = 170;
const PLOT = { left: 48, right: W - 12, top: 12, bottom: H - 26 };
/** Past this many days the dots would touch, so only the picked one is drawn. */
const MAX_DOTS = 24;

type Props = {
  name: string;
  unit: string;
  /** One value per day, oldest first, at least one. */
  days: { day: string; value: number }[];
  /** The picked day in words, after its date. */
  detail: (index: number) => string;
  hint: string;
};

/** One dot per day at its real date, so a break shows as a gap. The picked day is spelled out under the chart. */
export function DayChart(props: Props) {
  const days = () => props.days;
  const ticks = createMemo(() => axisTicks(days().map((d) => d.value)));
  const time = (day: string) => Date.parse(day);
  const points = createMemo(() => {
    const from = time(days()[0]!.day);
    const span = time(days().at(-1)!.day) - from;
    const low = ticks()[0]!;
    const height = ticks().at(-1)! - low;
    return days().map((d) => ({
      x: span === 0 ? (PLOT.left + PLOT.right) / 2 : PLOT.left + 6 + ((time(d.day) - from) / span) * (PLOT.right - PLOT.left - 12),
      y: PLOT.bottom - ((d.value - low) / height) * (PLOT.bottom - PLOT.top),
    }));
  });
  const tickY = (i: number) => PLOT.bottom - (i / (ticks().length - 1)) * (PLOT.bottom - PLOT.top);

  /** Null follows the latest day. */
  const [picked, setPicked] = createSignal<number | null>(null);
  const at = () => Math.min(picked() ?? Infinity, days().length - 1);
  const pick = (e: PointerEvent & { currentTarget: SVGSVGElement }) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * W;
    const all = points();
    setPicked(all.reduce((best, p, i) => (Math.abs(p.x - x) < Math.abs(all[best]!.x - x) ? i : best), 0));
  };

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        class="w-full touch-pan-y select-none"
        role="img"
        aria-label={`${props.name}, ${props.unit}: ${days().map((d) => `${dayLabel(d.day)} ${d.value}`).join(", ")}`}
        onPointerDown={pick}
        onPointerMove={pick}
      >
        <For each={ticks()}>
          {(t, i) => (
            <>
              <line x1={PLOT.left} x2={PLOT.right} y1={tickY(i())} y2={tickY(i())} stroke="var(--color-base-content)" stroke-opacity="0.15" />
              <text x={PLOT.left - 6} y={tickY(i()) + 4} text-anchor="end" font-size="12" fill="var(--color-base-content)">
                {i() === ticks().length - 1 ? `${t} ${props.unit}` : t}
              </text>
            </>
          )}
        </For>
        <line x1={points()[at()]!.x} x2={points()[at()]!.x} y1={PLOT.top} y2={PLOT.bottom} stroke="var(--color-base-content)" stroke-opacity="0.35" />
        <polyline
          points={points().map((p) => `${p.x},${p.y}`).join(" ")}
          fill="none"
          stroke="var(--chart-line)"
          stroke-width="2.5"
          stroke-linejoin="round"
          stroke-linecap="round"
        />
        <Show when={days().length <= MAX_DOTS}>
          <For each={points()}>{(p) => <circle cx={p.x} cy={p.y} r="4" fill="var(--chart-line)" stroke="var(--color-base-200)" stroke-width="2" />}</For>
        </Show>
        <circle cx={points()[at()]!.x} cy={points()[at()]!.y} r="7" fill="var(--chart-line)" stroke="var(--color-base-200)" stroke-width="2" />
        <Show
          when={days().length > 1}
          fallback={
            <text x={(PLOT.left + PLOT.right) / 2} y={H - 6} text-anchor="middle" font-size="12" fill="var(--color-base-content)">
              {dayLabel(days()[0]!.day)}
            </text>
          }
        >
          <text x={PLOT.left} y={H - 6} font-size="12" fill="var(--color-base-content)">
            {dayLabel(days()[0]!.day)}
          </text>
          <text x={PLOT.right} y={H - 6} text-anchor="end" font-size="12" fill="var(--color-base-content)">
            {dayLabel(days().at(-1)!.day)}
          </text>
        </Show>
      </svg>
      <p class="mt-1 text-sm" data-testid="picked-day">
        <span class="font-bold">{dayLabel(days()[at()]!.day)}</span> · {props.detail(at())}
      </p>
      <p class="text-xs opacity-70">{props.hint}</p>
    </div>
  );
}
