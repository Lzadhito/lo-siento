/**
 * Visit counts for the owner: are other people using the app, and do they come back?
 * Umami Cloud (~2 KB script, no cookies). Loaded only in a production build with `VITE_UMAMI_WEBSITE_ID` set,
 * and only after the page has loaded and the browser is idle, so it never competes with the app.
 * Sends page paths and a few event names. No user id, no profile data.
 */

export const ANALYTICS_OPT_OUT_KEY = "sidequest.analytics.off";
const DEFAULT_SCRIPT_URL = "https://cloud.umami.is/script.js";

type Umami = { track: (arg?: string | ((props: Record<string, unknown>) => Record<string, unknown>)) => void };
declare global {
  interface Window {
    umami?: Umami;
  }
}

let on = false;
/** Events fired before the script has arrived (or while it loads); sent once it is ready. */
let queue: string[] = [];

/** Ids in paths (friends, workouts) are replaced, so a report never shows who someone looked at. */
export function cleanPath(pathname: string): string {
  return pathname.replace(/^\/friends\/(workout\/)?(?!train$|race$)[^/]+$/, (_m, w) => `/friends/${w ?? ""}:id`);
}

/** `?notrack=1` once on a device (the owner's phone, laptop) turns it off there for good; `?notrack=0` turns it back on. */
function ownerOptedOut(search: string, storage: Pick<Storage, "getItem" | "setItem" | "removeItem">): boolean {
  try {
    const flag = new URLSearchParams(search).get("notrack");
    if (flag === "1") storage.setItem(ANALYTICS_OPT_OUT_KEY, "1");
    if (flag === "0") storage.removeItem(ANALYTICS_OPT_OUT_KEY);
    return storage.getItem(ANALYTICS_OPT_OUT_KEY) === "1";
  } catch {
    return false;
  }
}

const whenIdle = (fn: () => void) => {
  const go = () => ("requestIdleCallback" in window ? window.requestIdleCallback(fn, { timeout: 5000 }) : setTimeout(fn, 2000));
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
};

export function startAnalytics(
  id = import.meta.env.VITE_UMAMI_WEBSITE_ID as string | undefined,
  prod = import.meta.env.PROD,
  scriptUrl = (import.meta.env.VITE_UMAMI_SCRIPT_URL as string | undefined) || DEFAULT_SCRIPT_URL,
): void {
  if (!id || !prod || on) return;
  if (navigator.doNotTrack === "1" || ownerOptedOut(location.search, localStorage)) return;
  on = true;

  let last = "";
  const view = () => {
    const path = cleanPath(location.pathname);
    if (path === last) return;
    last = path;
    // Path only: no query string, no hash, no ids.
    window.umami?.track((p) => ({ ...p, url: path, title: path }));
  };

  // Single-page app: report a view whenever the route changes. Before the script loads, the first view is sent on load.
  for (const m of ["pushState", "replaceState"] as const) {
    const orig = history[m];
    history[m] = function (this: History, ...args: Parameters<History["pushState"]>) {
      const r = orig.apply(this, args);
      view();
      return r;
    };
  }
  window.addEventListener("popstate", view);

  whenIdle(() => {
    const s = document.createElement("script");
    s.defer = true;
    s.src = scriptUrl;
    s.dataset.websiteId = id;
    s.dataset.autoTrack = "false"; // we send the cleaned path ourselves
    s.dataset.doNotTrack = "true";
    s.onload = () => {
      last = "";
      view();
      for (const name of queue) window.umami?.track(name);
      queue = [];
    };
    document.head.appendChild(s);
  });
}

/** A few named moments only. No values, so nothing personal can leak in. */
export function trackEvent(name: "app_installed" | "session_finished" | "food_logged"): void {
  if (!on) return;
  if (window.umami) window.umami.track(name);
  else queue.push(name);
}
