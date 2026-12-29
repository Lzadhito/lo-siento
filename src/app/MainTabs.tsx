import { useLocation } from "@solidjs/router";

// Home holds the road and today's quest, gym or not (FB-077), so its icon is a flag.
const items = [
  { href: "/", label: "Home", icon: "M6 21V4h13l-3.5 4.5L19 13H6" },
  { href: "/food", label: "Food", icon: "M6 3v8a3 3 0 006 0V3M9 3v18M17 3c-2 0-3 3-3 6s1 4 3 4v8" },
];

/** Home and Food tabs, right under the title of those two screens. Friends has its own button in the bottom bar (BottomNav). */
export function MainTabs() {
  const location = useLocation();
  const active = (href: string) => (href === "/" ? location.pathname === "/" : location.pathname.startsWith(href));
  return (
    <nav class="tabs tabs-box main-tabs w-full" aria-label="Journey">
      {items.map((item) => (
        <a href={item.href} class={`tab flex-1 gap-2 ${active(item.href) ? "tab-active" : ""}`}>
          <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <path d={item.icon} />
          </svg>
          {item.label}
        </a>
      ))}
    </nav>
  );
}
