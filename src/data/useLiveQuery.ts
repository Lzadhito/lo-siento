import { liveQuery } from "dexie";
import { createSignal, onCleanup, type Accessor } from "solid-js";

/**
 * Reads from Dexie and re-runs whenever the data it touched changes, so screens
 * update with no manual refresh (CLAUDE.md rule 2: the UI reads from Dexie).
 * Call it during component setup; it unsubscribes when the component is disposed.
 */
export function useLiveQuery<T>(querier: () => T | Promise<T>, initial: T): Accessor<T> {
  // Boxed so a result that is itself a function is never mistaken for a setter or compute function.
  const [box, setBox] = createSignal<{ value: T }>({ value: initial });
  const subscription = liveQuery(querier).subscribe({
    next: (result) => setBox({ value: result }),
    error: (error) => console.error("useLiveQuery failed", error),
  });
  onCleanup(() => subscription.unsubscribe());
  return () => box().value;
}
