import { createSignal } from "solid-js";

/** The shape of `registerSW` from `virtual:pwa-register`, so tests can pass a fake. */
export type RegisterSW = (options: { onNeedRefresh?: () => void }) => (reloadPage?: boolean) => Promise<void>;

export type UpdatePrompt = {
  /** True when a new version is installed and waiting. */
  ready: () => boolean;
  /** Switch to the new version (reloads the page). Only on the user's tap. */
  reload: () => Promise<void>;
  /** Keep using the current version for now. */
  dismiss: () => void;
};

/**
 * Registers the service worker in "prompt" mode: a new version waits until the user agrees,
 * so a reload never happens in the middle of a set at the gym.
 */
export function createUpdatePrompt(register: RegisterSW): UpdatePrompt {
  const [ready, setReady] = createSignal(false);
  const update = register({ onNeedRefresh: () => setReady(true) });
  return {
    ready,
    reload: () => update(true),
    dismiss: () => setReady(false),
  };
}
