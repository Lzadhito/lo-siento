import { onCleanup, untrack } from "solid-js";

/**
 * Back closes the open sheet instead of leaving the page. An open sheet gets a history entry on the same URL,
 * so going back pops it and closes the sheet.
 *
 * Closing a sheet any other way leaves the history alone: going back on our own would cancel a page change
 * started right after. The spare entry is reused by the next sheet, or stepped over on the next back.
 */
const open: (() => void)[] = [];
let listening = false;

type Entry = { sheet: number; depth: number | undefined };

/** `_sheet` is ours. `_depth` is the router's, and our entry copies it, so only a real page change moves it. */
const entry = (): Entry => {
  const s = history.state as { _sheet?: number; _depth?: number } | null;
  return { sheet: s?._sheet ?? 0, depth: s?._depth };
};
let at: Entry = { sheet: 0, depth: undefined };

/** Runs a task later, so one sheet swapped for another adds nothing. */
function addEntries(): void {
  setTimeout(() => {
    // The router's own state stays on the entry, so it sees the same place in the same page.
    for (let n = entry().sheet + 1; n <= open.length; n++) history.pushState({ ...history.state, _sheet: n }, "");
    if (open.length) at = entry();
  });
}

function onPop(): void {
  const from = at;
  at = entry();
  // Back from a sheet's entry with no sheet left to close: the press has to do something, so go one further.
  if (at.depth === from.depth && at.sheet < from.sheet && open.length <= at.sheet) return history.back();
  while (open.length > at.sheet) open.pop()!();
}

/** Put it inside whatever should close on back. It is open for as long as this is rendered. */
export function BackClose(props: { onClose: () => void }) {
  if (!listening) {
    listening = true;
    window.addEventListener("popstate", onPop);
  }
  const close = () => untrack(() => props.onClose());
  open.push(close);
  addEntries();
  onCleanup(() => {
    const i = open.indexOf(close);
    if (i >= 0) open.splice(i, 1);
  });
  return null;
}
