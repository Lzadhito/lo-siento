import { HIGH_FIVE, nameList, type Clap } from "../../domain/friends/highFive";
import * as copy from "./copy";
import { markSeen } from "./seen";

/** Both hands are in. Counts as seen as soon as it shows, and stays until the button or the page closes. */
export function ClapCard(props: { me: string; claps: Clap[]; nameOf: (id: string) => string; onDone: (keys: string[]) => void }) {
  const keys = () => props.claps.map((c) => c.key);
  return (
    <div ref={() => markSeen(props.me, keys())} class="card items-center gap-3 bg-base-200 p-4 text-center" role="status">
      <p class="text-6xl" aria-hidden="true">
        <span class="clap-left">{HIGH_FIVE}</span>
        <span class="clap-right">{HIGH_FIVE}</span>
      </p>
      <p class="text-lg font-bold">{copy.clapped(nameList(props.claps.map((c) => props.nameOf(c.friend))))}</p>
      <button
        type="button"
        class="btn btn-primary w-full"
        onClick={() => {
          markSeen(props.me, keys());
          props.onDone(keys());
        }}
      >
        {copy.clapDone}
      </button>
    </div>
  );
}
