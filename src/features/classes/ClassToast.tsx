import { createSignal, Show } from "solid-js";

const SHOWN_MS = 4000;
const [text, setText] = createSignal<string | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;

/** Says a class was saved. Kept outside the screens, because saving on Today moves to Home. */
export function showClassToast(message: string): void {
  clearTimeout(timer);
  setText(message);
  timer = setTimeout(() => setText(null), SHOWN_MS);
}

export function ClassToast() {
  return (
    <Show when={text()}>
      <div class="toast toast-top toast-center z-50 w-full max-w-md px-4">
        <div role="status" class="alert alert-success">
          <span>{text()}</span>
        </div>
      </div>
    </Show>
  );
}
