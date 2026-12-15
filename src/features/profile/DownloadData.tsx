import { createSignal, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { exportFileName, readExport } from "../../data/export";

/** FB-005: a JSON copy of your own data, made on the phone, so it works offline. */
export function DownloadData(props: { profile: Profile }) {
  const [done, setDone] = createSignal(false);
  async function download() {
    const now = new Date().toISOString();
    const data = await readExport(props.profile, now);
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = exportFileName(now);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDone(true);
  }
  return (
    <div class="flex flex-col gap-2 rounded-box border border-base-300 p-3" aria-label="Your data">
      <span class="font-medium">Your data</span>
      <span class="text-sm">A copy of your sessions, food, weight and settings as one file. Keep it somewhere safe. Photos aren't included.</span>
      <button type="button" class="btn btn-outline btn-lg w-full" onClick={() => void download()}>
        Download my data
      </button>
      <Show when={done()}>
        <span class="text-sm" role="status">
          Saved to your downloads.
        </span>
      </Show>
    </div>
  );
}
