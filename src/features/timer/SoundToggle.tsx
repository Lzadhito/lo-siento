import { createSignal } from "solid-js";
import { setSoundMuted, soundMuted, unlockSound } from "./alerts";

/** FB-094: on the timer bars. Mutes the timer sounds only; the vibration stays. */
export function SoundToggle() {
  const [muted, setMuted] = createSignal(soundMuted());
  const flip = () => {
    const next = !muted();
    if (!next) unlockSound(); // still inside the tap
    setSoundMuted(next);
    setMuted(next);
  };
  return (
    <button
      type="button"
      class="btn btn-ghost size-11 min-h-0 shrink-0 text-inherit!"
      aria-label={muted() ? "Unmute timer sound" : "Mute timer sound"}
      aria-pressed={muted() ? "true" : "false"}
      onClick={flip}
    >
      {muted() ? "🔕" : "🔔"}
    </button>
  );
}
