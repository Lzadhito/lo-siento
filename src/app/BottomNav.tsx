import { Show } from "solid-js";
import { useLocation } from "@solidjs/router";
import { useFriendsWaiting } from "../features/friends/waiting";

const items = [
  { href: "/", label: "Journey", icon: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" },
  { href: "/friends", label: "Friends", icon: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 6M18 14.5a6.5 6.5 0 013.5 5.5" },
];

/** No bar here: Today has its Start button at the bottom, a workout its rest bar (FB-041). */
const noBar = ["/today", "/session"];
export const hasBottomNav = (path: string): boolean => !noBar.some((p) => path.startsWith(p));

/** Main nav at the bottom: the Journey (Home and Food, which have their tabs at the top) and Friends. */
export function BottomNav() {
  const location = useLocation();
  const waiting = useFriendsWaiting();
  const active = (href: string) => (href === "/" ? location.pathname === "/" || location.pathname.startsWith("/food") : location.pathname.startsWith(href));
  return (
    <nav class="dock z-10" aria-label="Main">
      {items.map((item) => (
        // "true", not "page": the router owns "page" and takes it off once the address has a ?tab=.
        <a href={item.href} class={active(item.href) ? "dock-active" : ""} aria-current={active(item.href) ? "true" : undefined}>
          <span class="relative">
            <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d={item.icon} />
            </svg>
            {/* A small dot, with no number, only while something needs my answer (FB-049, FB-085). */}
            <Show when={item.href === "/friends" && !active(item.href) && waiting()}>
              <span class="status bg-red-600 text-red-600 absolute -top-1 -right-2 size-3 border-2 border-base-content" aria-hidden="true" />
            </Show>
          </span>
          <span class="dock-label">{item.label}</span>
          <Show when={item.href === "/friends" && !active(item.href) && waiting()}>
            <span class="sr-only">, someone is waiting</span>
          </Show>
        </a>
      ))}
    </nav>
  );
}
