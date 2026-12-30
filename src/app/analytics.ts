/**
 * Visit counts for the owner: are other people using the app, and do they come back?
 * Google Analytics 4, loaded only when `VITE_GA_MEASUREMENT_ID` is set in a production build.
 * One first-party cookie (GA's random id, so returning visitors can be counted), no user id, no profile data: only page paths and a few event names.
 */

export const ANALYTICS_OPT_OUT_KEY = "sidequest.analytics.off";

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

let on = false;
let track: (name: string) => void = () => undefined;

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

export function startAnalytics(id = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined, prod = import.meta.env.PROD): void {
  if (!id || !prod || on) return;
  if (navigator.doNotTrack === "1" || ownerOptedOut(location.search, localStorage)) return;
  on = true;

  const w = window;
  w.dataLayer = w.dataLayer || [];
  const gtag: Gtag = function () {
    // gtag.js needs the real `arguments` object, not an array.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  gtag("js", new Date());
  gtag("config", id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, anonymize_ip: true });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);

  let last = "";
  const view = () => {
    const path = cleanPath(location.pathname);
    if (path === last) return;
    last = path;
    gtag("event", "page_view", { page_path: path, page_title: path });
  };
  for (const m of ["pushState", "replaceState"] as const) {
    const orig = history[m];
    history[m] = function (this: History, ...args: Parameters<History["pushState"]>) {
      const r = orig.apply(this, args);
      view();
      return r;
    };
  }
  window.addEventListener("popstate", view);
  view();
  track = (name) => gtag("event", name);
}

/** A few named moments only. No values, so nothing personal can leak in. */
export function trackEvent(name: "app_installed" | "session_finished" | "food_logged"): void {
  track(name);
}
