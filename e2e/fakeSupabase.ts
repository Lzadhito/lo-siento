import type { BrowserContext, Route } from "@playwright/test";

type Row = Record<string, unknown> & { id: string; user_id?: string; updated_at: string };
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const TIMES = /_at$/;

/**
 * Just enough of Supabase for sign-in and sync: Google always says yes (or cancels), rows live in memory and can be
 * shared by several browsers. Like the real one it allows one profile per account and writes times as "+00:00".
 */
export class FakeSupabase {
  tables = new Map<string, Map<string, Row>>();
  user = { id: "11111111-1111-4111-8111-111111111111", email: "sam@example.com", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: "2026-12-01T00:00:00Z" };
  googleSays: "yes" | "cancel" = "yes";
  /** What a database function answers; the rest answer with an empty list. */
  rpc: Record<string, unknown> = {};
  /** Hold every data answer until released, to see the waiting screen. */
  hold: Promise<void> | null = null;

  rows(table: string): Row[] {
    return [...(this.tables.get(table)?.values() ?? [])];
  }

  async attach(context: BrowserContext): Promise<void> {
    await context.route("https://supabase.test/**", (route) => this.answer(route));
  }

  private async answer(route: Route): Promise<void> {
    const req = route.request();
    const url = new URL(req.url());
    const json = (body: unknown, status = 200) => route.fulfill({ status, headers: cors, contentType: "application/json", body: JSON.stringify(body) });
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });

    if (url.pathname === "/auth/v1/authorize") {
      const back = url.searchParams.get("redirect_to")!;
      const now = Math.floor(Date.now() / 1000);
      const part = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
      const token = `${part({ alg: "HS256", typ: "JWT" })}.${part({ sub: this.user.id, exp: now + 3600, iat: now, aud: "authenticated" })}.${part({})}`;
      const to = this.googleSays === "yes"
        ? `${back}#access_token=${token}&expires_in=3600&expires_at=${now + 3600}&refresh_token=r&token_type=bearer`
        : `${back}?error=access_denied&error_description=The+user+denied+access`;
      return route.fulfill({ contentType: "text/html", body: `<script>location.replace(${JSON.stringify(to)})</script>` });
    }
    if (url.pathname === "/auth/v1/user") return json(this.user);
    if (url.pathname.startsWith("/auth/")) return json({});
    if (this.hold) await this.hold;
    if (url.pathname.startsWith("/rest/v1/rpc/")) return json(this.rpc[url.pathname.split("/").at(-1)!] ?? []);

    const table = url.pathname.replace("/rest/v1/", "");
    const store = this.tables.get(table) ?? new Map<string, Row>();
    this.tables.set(table, store);
    if (req.method() === "POST") {
      for (const row of [req.postDataJSON()].flat() as Row[]) {
        if (table === "profiles" && [...store.values()].some((r) => r.user_id === row.user_id && r.id !== row.id)) {
          return json({ message: 'duplicate key value violates unique constraint "profiles_user_id_key"' }, 409);
        }
        const old = store.get(row.id);
        if (old && Date.parse(old.updated_at) > Date.parse(row.updated_at)) continue;
        const saved = Object.fromEntries(Object.entries(row).map(([k, v]) => [k, TIMES.test(k) && typeof v === "string" ? v.replace("Z", "+00:00") : v]));
        store.set(row.id, { ...old, ...saved } as Row);
      }
      return route.fulfill({ status: 201, headers: cors });
    }
    let rows = [...store.values()];
    const owner = url.searchParams.get("user_id")?.replace("eq.", "");
    const since = url.searchParams.get("updated_at")?.replace("gte.", "");
    if (owner) rows = rows.filter((r) => r.user_id === owner);
    if (since) rows = rows.filter((r) => Date.parse(r.updated_at) >= Date.parse(since));
    const from = Number(url.searchParams.get("offset") ?? 0);
    return json(rows.slice(from, from + Number(url.searchParams.get("limit") ?? 1000)));
  }
}
