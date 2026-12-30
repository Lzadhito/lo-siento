/**
 * Visit counts for the owner: are other people using the app, and do they come back?
 * PostHog Cloud. Loaded only in a production build with `VITE_POSTHOG_KEY` set, as a lazy chunk
 * fetched after the page has loaded and the browser is idle, so it is never in the app's startup path.
 * No autocapture, no session recording. Sends masked page paths and a few event names. No user id, no profile data.
 */

export const ANALYTICS_OPT_OUT_KEY = "sidequest.analytics.off";
const DEFAULT_HOST = "https://us.i.posthog.com";

let on = false;
type Ph = { capture: (event: string, props?: Record<string, unknown>) => void };
let ph: Ph | null = null;
/** Events fired before PostHog has loaded; sent once it is ready. */
let queue: [string, Record<string, unknown>?][] = [];

const send = (event: string, props?: Record<string, unknown>) => (ph ? ph.capture(event, props) : queue.push([event, props]));

/** Ids in paths (friends, workouts) are replaced, so a report never shows who someone looked at. */
export function cleanPath(pathname: string): string {
  return pathname.replace(/^\/friends\/(workout\/)?(?!train$|race$)[^/]+$/, (_m, w) => `/friends/${w ?? ""}:id`);
}

/** `?analytics=off` once on a device (the owner's phone, laptop) turns it off there for good; `?analytics=on` turns it back on. Same in every app. */
function ownerOptedOut(search: string, storage: Pick<Storage, "getItem" | "setItem" | "removeItem">): boolean {
  try {
    const flag = new URLSearchParams(search).get("analytics");
    if (flag === "off") storage.setItem(ANALYTICS_OPT_OUT_KEY, "1");
    if (flag === "on") storage.removeItem(ANALYTICS_OPT_OUT_KEY);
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
  key = import.meta.env.VITE_POSTHOG_KEY as string | undefined,
  prod = import.meta.env.PROD,
  host = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || DEFAULT_HOST,
): void {
  if (!key || !prod || on) return;
  if (navigator.doNotTrack === "1" || ownerOptedOut(location.search, localStorage)) return;
  on = true;

  let last = "";
  const view = () => {
    const path = cleanPath(location.pathname);
    if (path === last) return;
    last = path;
    // Path only: no query string, no hash, no ids.
    send("$pageview", { $current_url: location.origin + path, $pathname: path });
  };

  // Single-page app: report a view whenever the route changes. Views before PostHog loads wait in the queue.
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
  const standalone = window.matchMedia?.("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  send("app_open", { display_mode: standalone ? "standalone" : "browser" });

  // The library is a separate chunk, fetched only once the page is done and the browser is idle.
  whenIdle(() => {
    void import("posthog-js")
      .then(({ default: posthog }) => {
        posthog.init(key, {
          api_host: host,
          autocapture: false,
          capture_pageview: false,
          capture_pageleave: false,
          disable_session_recording: true,
          disable_surveys: true,
          disable_external_dependency_loading: true,
          advanced_disable_flags: true,
          person_profiles: "identified_only",
          persistence: "localStorage",
          respect_dnt: true,
          ip: false,
          // Strip the real URL from every event; only the masked path is sent.
          sanitize_properties: (props) => ({ ...props, $current_url: location.origin + cleanPath(location.pathname), $referrer: undefined, $referring_domain: undefined }),
        });
        ph = posthog;
        for (const [e, p] of queue) posthog.capture(e, p);
        queue = [];
      })
      .catch(() => undefined); // offline: stay quiet, the app doesn't need it
  });
}

/** A few named moments only. No values, so nothing personal can leak in. */
export function trackEvent(name: "pwa_install" | "session_finished" | "food_logged" | "skill_quest_started" | "skill_test_passed" | "skill_used"): void {
  if (on) send(name);
}
