import type { JSX } from "@solidjs/web";

/** Page title with a home icon button on its left. For pages without the Home/Food tabs (avatar menu pages, Today). */
export function PageTitle(props: { children?: JSX.Element }) {
  return (
    <div class="flex items-center gap-2">
      <a href="/" class="btn btn-ghost btn-square" aria-label="Home">
        <svg viewBox="0 0 24 24" class="size-7 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10" />
        </svg>
      </a>
      <h1 class="text-2xl font-bold">{props.children}</h1>
    </div>
  );
}
