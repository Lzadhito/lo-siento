import { Show } from "solid-js";
import { useLocation } from "@solidjs/router";
import { useFriendsWaiting } from "../features/friends/waiting";

// Home holds the training (calendar, today's session), so its icon is a dumbbell.
const items = [
  { href: "/", label: "Home", icon: "M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12" },
  { href: "/food", label: "Food", icon: "M6 3v8a3 3 0 006 0V3M9 3v18M17 3c-2 0-3 3-3 6s1 4 3 4v8" },
  { href: "/friends", label: "Friends", icon: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 6M18 14.5a6.5 6.5 0 013.5 5.5" },
];

/**
 * Main nav: Home, Food and Friends tabs, shown right under the title of those three screens.
 * Friends gets a small dot, with no number, while a friend waits for an answer (FB-049).
 * Netlify's free plan pins a "Powered by Netlify" badge to the bottom right, so nothing tappable lives down there.
 */
export function MainTabs() {
  const location = useLocation();
  const waiting = useFriendsWaiting();
  const active = (href: string) => (href === "/" ? location.pathname === "/" : location.pathname.startsWith(href));
  return (
    <nav class="tabs tabs-box main-tabs w-full" aria-label="Main">
      {items.map((item) => (
        <a href={item.href} class={`tab relative flex-1 gap-2 px-2 ${active(item.href) ? "tab-active" : ""}`}>
          <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path d={item.icon} />
          </svg>
          {item.label}
          <Show when={item.href === "/friends" && !active(item.href) && waiting()}>
            <span class="status status-primary absolute top-1.5 right-1.5 size-3 border-2 border-base-content">
              <span class="sr-only">, someone is waiting</span>
            </span>
          </Show>
        </a>
      ))}
    </nav>
  );
}
