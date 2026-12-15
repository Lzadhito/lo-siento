// Deno only (Edge Functions): kept out of the app tsconfig because web-push is a Deno npm: import.
// Sends web pushes with VAPID. Secrets: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto: or https: URL).
import webpush from "web-push";
import { isGone, type PushPayload } from "../_shared/push.ts";

export type Target = { endpoint: string; p256dh: string; auth: string };

export function setupVapid(env: (k: string) => string | undefined): void {
  webpush.setVapidDetails(env("VAPID_SUBJECT")!, env("VAPID_PUBLIC_KEY")!, env("VAPID_PRIVATE_KEY")!);
}

/** Sends to every target. Returns endpoints that are gone, so the caller can delete them. */
export async function sendAll(targets: Target[], payload: PushPayload): Promise<{ sent: number; gone: string[] }> {
  const gone: string[] = [];
  let sent = 0;
  await Promise.all(
    targets.map(async (t) => {
      try {
        await webpush.sendNotification({ endpoint: t.endpoint, keys: { p256dh: t.p256dh, auth: t.auth } }, JSON.stringify(payload), { TTL: 60 * 60 });
        sent++;
      } catch (e) {
        if (isGone((e as { statusCode?: number }).statusCode)) gone.push(t.endpoint);
      }
    }),
  );
  return { sent, gone };
}
