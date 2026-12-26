import * as copy from "./copy";
import { DayChart } from "./DayChart";
import { setsText, unitOf, type Lift } from "./lifts";

/** The heaviest set per day of one exercise. */
export function LiftChart(props: { lift: Lift }) {
  const h = () => props.lift.history;
  return (
    <DayChart
      name={props.lift.name}
      unit={unitOf(h().metric, props.lift.timed)}
      days={h().days}
      detail={(i) => setsText(h().days[i]!, props.lift.timed)}
      hint={h().days.length > 1 ? copy.dayHint : copy.liftsOne}
    />
  );
}
