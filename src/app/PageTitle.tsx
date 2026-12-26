import type { JSX } from "@solidjs/web";

/** Page title with a castle (home) button on its left. For pages without the Home/Food tabs (avatar menu pages, Today). */
export function PageTitle(props: { children?: JSX.Element }) {
  return (
    <div class="flex items-center gap-2">
      <a href="/" class="btn btn-ghost btn-square" aria-label="Home">
        <svg viewBox="0 0 24 24" class="size-7 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 21V8h3v2.5h3V8h4v2.5h3V8h3v13h-5.5v-4a2.5 2.5 0 0 0-5 0v4zM12 8V2.5l4 1.5-4 1.5" />
        </svg>
      </a>
      <h1 class="text-2xl font-bold">{props.children}</h1>
    </div>
  );
}
