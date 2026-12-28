import { createSignal } from "solid-js";
import { alertsOn, setAlertsOn } from "./alerts";

/** FB-069 in Settings. Turning it on plays the alert once. */
export function TimerAlertSwitch() {
  const [on, setOn] = createSignal(alertsOn());
  const flip = (to: boolean) => {
    setAlertsOn(to);
    setOn(to);
  };
  return (
    <label class="label flex w-full cursor-pointer justify-between gap-3 whitespace-normal rounded-box border border-base-300 p-3">
      <span>
        <span class="block font-medium text-base-content">Timer sound and vibration</span>
        <span class="block text-sm">Just for this phone.</span>
      </span>
      <input type="checkbox" role="switch" class="toggle shrink-0" checked={on()} onChange={(e) => flip(e.currentTarget.checked)} />
    </label>
  );
}
