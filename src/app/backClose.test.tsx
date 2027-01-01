import { render } from "@solidjs/testing-library";
import { createSignal, flush, Show } from "solid-js";
import { describe, expect, it } from "vitest";
import { BackClose } from "./backClose";

const tick = () => new Promise((r) => setTimeout(r, 30));
const state = () => history.state as { _sheet?: number; page?: string } | null;

function setup() {
  const [open, setOpen] = createSignal(false);
  render(() => (
    <Show when={open()}>
      <BackClose onClose={() => setOpen(false)} />
    </Show>
  ));
  return { open, set: (v: boolean) => (setOpen(v), flush()) };
}

/** Two pages, the second one open. */
function pages() {
  history.pushState({ page: "first", _depth: 1 }, "");
  history.pushState({ page: "second", _depth: 2 }, "");
}

describe("BackClose", () => {
  it("closes on back and stays on the page", async () => {
    pages();
    const s = setup();
    s.set(true);
    await tick();
    history.back();
    await tick();
    expect(s.open()).toBe(false);
    expect(state()).toEqual({ page: "second", _depth: 2 });
  });

  it("leaves the page on one back after the sheet was closed another way", async () => {
    pages();
    const s = setup();
    s.set(true);
    await tick();
    s.set(false);
    await tick();
    history.back();
    await tick();
    expect(state()?.page).toBe("first");
  });

  it("reuses the spare entry for the next sheet", async () => {
    pages();
    const s = setup();
    s.set(true);
    await tick();
    const length = history.length;
    s.set(false);
    s.set(true);
    await tick();
    expect(history.length).toBe(length);
    history.back();
    await tick();
    expect(s.open()).toBe(false);
    expect(state()?.page).toBe("second");
  });
});
