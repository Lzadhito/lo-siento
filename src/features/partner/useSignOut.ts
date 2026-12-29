import { createSignal } from "solid-js";
import { signOut } from "../../data/syncRunner";

/** Sign out in two taps when some changes haven't been sent: the first one only warns. */
export function useSignOut() {
  const [unsent, setUnsent] = createSignal<number | null>(null);
  const tap = async () => {
    const r = await signOut(unsent() !== null);
    if (!r.ok) setUnsent(r.left);
  };
  return { unsent, tap, reset: () => void setUnsent(null) };
}
