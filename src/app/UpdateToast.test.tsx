import { fireEvent, render } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { describe, expect, test, vi } from "vitest";
import { UpdateToast } from "./UpdateToast";
import { createUpdatePrompt } from "./updates";

function setup() {
  const update = vi.fn(() => Promise.resolve());
  let onNeedRefresh: (() => void) | undefined;
  const prompt = createUpdatePrompt((options) => {
    onNeedRefresh = options.onNeedRefresh;
    return update;
  });
  const u = render(() => <UpdateToast prompt={prompt} />);
  const newVersionReady = () => {
    onNeedRefresh?.();
    flush();
  };
  return { u, update, newVersionReady };
}

describe("update prompt", () => {
  test("hidden until a new version is ready", () => {
    const { u } = setup();
    expect(u.queryByText("New version ready.")).toBeNull();
  });

  test("a new version shows the prompt and nothing reloads on its own", () => {
    const { u, update, newVersionReady } = setup();
    newVersionReady();
    expect(u.getByText("New version ready.")).toBeTruthy();
    expect(update).not.toHaveBeenCalled();
  });

  test("Reload switches to the new version", () => {
    const { u, update, newVersionReady } = setup();
    newVersionReady();
    fireEvent.click(u.getByRole("button", { name: "Reload" }));
    expect(update).toHaveBeenCalledWith(true);
  });

  test("Later hides the prompt and keeps the old version", () => {
    const { u, update, newVersionReady } = setup();
    newVersionReady();
    fireEvent.click(u.getByRole("button", { name: "Later" }));
    flush();
    expect(u.queryByText("New version ready.")).toBeNull();
    expect(update).not.toHaveBeenCalled();
  });
});
