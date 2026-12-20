import { useLocation } from "@solidjs/router";

// Home holds the training (calendar, today's session), so its icon is a dumbbell.
const items = [
  { href: "/", label: "Home", icon: "M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12" },
  { href: "/food", label: "Food", icon: "M6 3v8a3 3 0 006 0V3M9 3v18M17 3c-2 0-3 3-3 6s1 4 3 4v8" },
];

/**
 * Main nav: Home and Food tabs, shown right under the title of those two screens.
 * Netlify's free plan pins a "Powered by Netlify" badge to the bottom right, so nothing tappable lives down there.
 */
export function MainTabs() {
  const location = useLocation();
  const active = (href: string) => (href === "/" ? location.pathname === "/" : location.pathname.startsWith(href));
  return (
    <nav class="tabs tabs-box main-tabs w-full" aria-label="Main">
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
