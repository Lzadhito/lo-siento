import { createSignal } from "solid-js";
import { trackEvent } from "./analytics";

/** Chrome/Android's install event. Not in the TypeScript DOM types. */
export type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type InstallEnv = {
  /** Where the `beforeinstallprompt` and `appinstalled` events fire. */
  target: Pick<EventTarget, "addEventListener">;
  storage: Pick<Storage, "getItem" | "setItem">;
  userAgent: string;
  /** True when the app already runs from the home screen. */
  standalone: boolean;
};

export type InstallPrompt = {
  /** Which toast to show, or none. `native` has an install button; `ios` shows add-to-home-screen steps. */
  mode: () => "native" | "ios" | null;
  /** Opens the browser's install dialog (native mode only). */
  install: () => Promise<void>;
  /** Hide the toast and remember it, so it does not come back. */
  dismiss: () => void;
};

export const INSTALL_DISMISSED_KEY = "sidequest.install.dismissed";

export function isIosSafari(userAgent: string): boolean {
  const ios = /iPad|iPhone|iPod/.test(userAgent);
  // Chrome, Firefox and Edge on iOS can't add to the home screen; only Safari can.
  return (
    ios &&
    /Safari/.test(userAgent) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS/.test(userAgent)
  );
}

/** True when the app runs from the home screen, not in a browser tab. */
export const isInstalled = () =>
  (window.matchMedia?.("(display-mode: standalone)").matches ?? false) ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export function browserInstallEnv(): InstallEnv {
  return {
    target: window,
    storage: localStorage,
    userAgent: navigator.userAgent,
    standalone: isInstalled(),
  };
}

/** Offers "add to home screen" once, unless the app is installed already or the user said no. */
export function createInstallPrompt(env: InstallEnv): InstallPrompt {
  const read = () => {
    try {
      return env.storage.getItem(INSTALL_DISMISSED_KEY) === "1";
    } catch {
      return false;
    }
  };
  const [dismissed, setDismissed] = createSignal(read());
  const [installed, setInstalled] = createSignal(env.standalone);
  const [event, setEvent] = createSignal<InstallEvent | null>(null);

  env.target.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    setEvent(e as InstallEvent);
  });
  env.target.addEventListener("appinstalled", () => {
    setInstalled(true);
    trackEvent("app_installed");
  });

  const dismiss = () => {
    setDismissed(true);
    try {
      env.storage.setItem(INSTALL_DISMISSED_KEY, "1");
    } catch {
      /* private mode: hidden for this visit only */
    }
  };

  return {
    mode: () => {
      if (installed() || dismissed()) return null;
      if (event()) return "native";
      return isIosSafari(env.userAgent) ? "ios" : null;
    },
    install: async () => {
      const e = event();
      if (!e) return;
      setEvent(null);
      await e.prompt();
      await e.userChoice.catch(() => undefined);
      dismiss();
    },
    dismiss,
  };
}
